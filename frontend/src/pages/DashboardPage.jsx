import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  announcementsAPI,
  profilesAPI,
  tasksAPI,
  worksAPI
} from '../services/api';
import { CORE_TEAM_IDS, DEFAULT_TEAM_SEED } from '../data/contentData';
import { getSeenTaskIds, markTasksAsSeen } from '../utils/helpers';
import UserAvatar from '../components/UserAvatar';
import FilePreviewModal from '../components/FilePreviewModal';
import EditWorkModal from '../components/EditWorkModal';
import TopicDeliverablesModal from '../components/TopicDeliverablesModal';
import OverviewTab from '../components/dashboard/OverviewTab';
import UploadWorkTab from '../components/dashboard/UploadWorkTab';
import WorkHistoryTab from '../components/dashboard/WorkHistoryTab';
import PendingTab from '../components/dashboard/PendingTab';
import PillarsTab from '../components/dashboard/PillarsTab';
import TasksTab from '../components/dashboard/TasksTab';
import TeamMembersTab from '../components/dashboard/TeamMembersTab';
import ContentLibraryTab from '../components/dashboard/ContentLibraryTab';
import ProfileTab from '../components/dashboard/ProfileTab';
import AdminPortalTab from '../components/dashboard/AdminPortalTab';

const VALID_TABS = [
  'overview',
  'upload',
  'worklog',
  'pending',
  'pillars',
  'tasks',
  'team',
  'catalog',
  'profile',
  'admin'
];

export default function DashboardPage({
  currentUser,
  onUpdateCurrentUser,
  onLogout,
  showToast
}) {
  const { tab: routeTab } = useParams();
  const navigate = useNavigate();

  const isAdmin = currentUser?.role === 'Admin';
  const activeTab =
    VALID_TABS.includes(routeTab) && (routeTab !== 'admin' || isAdmin)
      ? routeTab
      : 'overview';

  const [prevTab, setPrevTab] = useState('overview');
  const [users, setUsers] = useState(DEFAULT_TEAM_SEED);
  const [works, setWorks] = useState(() => {
    try {
      const cached = localStorage.getItem('plexar_works_cache_v1');
      return cached ? JSON.parse(cached) : [];
    } catch (e) {
      return [];
    }
  });
  const [tasks, setTasks] = useState([]);
  const [announcement, setAnnouncement] = useState(null);
  const [avatarVersion, setAvatarVersion] = useState(0);

  // Filters & navigation context
  const [workSearch, setWorkSearch] = useState('');
  const [workFilterStatus, setWorkFilterStatus] = useState('all');
  const [activePillarView, setActivePillarView] = useState('Infotainment');
  const [uploadPrefill, setUploadPrefill] = useState(null);

  // Notification Center
  const [notifOpen, setNotifOpen] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState(() => {
    try {
      const raw = localStorage.getItem(`plexar_read_notifs_${currentUser?.id || 'guest'}`);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });

  // Modals
  const [previewWork, setPreviewWork] = useState(null);
  const [editingWork, setEditingWork] = useState(null);
  const [topicModalContext, setTopicModalContext] = useState(null);

  const persistWorksCache = (list) => {
    try {
      const light = (list || []).map(({ fileData, ...rest }) => ({
        ...rest,
        fileData: '',
        hasFile: Boolean(rest.hasFile || fileData || rest.videoUrl)
      }));
      localStorage.setItem('plexar_works_cache_v1', JSON.stringify(light));
    } catch (e) {
      // ignore storage quota errors
    }
  };

  const syncData = useCallback(async () => {
    if (!currentUser) return;
    const [pResult, wResult, tResult, aResult] = await Promise.allSettled([
      profilesAPI.getAll(),
      worksAPI.getAll(),
      tasksAPI.getAll(),
      announcementsAPI.getLatest()
    ]);

    if (pResult.status === 'fulfilled' && pResult.value?.profiles?.length) {
      setUsers(pResult.value.profiles);
      const refreshed = pResult.value.profiles.find((u) => u.id === currentUser.id);
      if (refreshed) onUpdateCurrentUser(refreshed);
    }
    if (wResult.status === 'fulfilled' && wResult.value?.works) {
      setWorks(wResult.value.works);
      persistWorksCache(wResult.value.works);
    } else if (wResult.status === 'rejected') {
      console.warn('Works sync failed:', wResult.reason?.message);
      showToast(`Could not load uploads: ${wResult.reason?.message || 'Server error'}`);
    }
    if (tResult.status === 'fulfilled' && tResult.value?.tasks) {
      setTasks(tResult.value.tasks);
    }
    if (aResult.status === 'fulfilled' && aResult.value?.announcement) {
      setAnnouncement(aResult.value.announcement);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    syncData();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') syncData();
    }, 30000);
    const handleFocus = () => syncData();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncData();
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [syncData]);

  const handleViewWorkFile = async (w) => {
    if (!w) return;
    if (w.fileData || w.videoUrl) {
      setPreviewWork(w);
      return;
    }
    if (w.hasFile) {
      try {
        showToast('Loading file preview...');
        const res = await worksAPI.getById(w.id);
        if (res?.work) {
          setWorks((prev) => prev.map((item) => (item.id === w.id ? res.work : item)));
          setPreviewWork(res.work);
          return;
        }
      } catch (err) {
        showToast(err.message);
        return;
      }
    }
    setPreviewWork(w);
  };

  useEffect(() => {
    if (activeTab === 'tasks' && currentUser) {
      const myTasks = tasks.filter(
        (t) => t.assigneeId === currentUser.id || currentUser.role === 'Admin'
      );
      markTasksAsSeen(
        currentUser.id,
        myTasks.map((t) => t.id)
      );
    }
  }, [activeTab, tasks, currentUser]);

  const switchDashTab = (nextTab) => {
    if (nextTab !== activeTab) {
      setPrevTab(activeTab);
    }
    navigate(`/dashboard/${nextTab}`);
  };

  const coreMembers = users
    .filter((u) => CORE_TEAM_IDS.includes(u.id))
    .sort((a, b) => CORE_TEAM_IDS.indexOf(a.id) - CORE_TEAM_IDS.indexOf(b.id));

  const myTasks = tasks.filter(
    (t) => t.assigneeId === currentUser.id || currentUser.role === 'Admin'
  );
  const seenIds = getSeenTaskIds(currentUser.id);
  const unseenTaskCount = myTasks.filter((t) => !seenIds.includes(t.id)).length;
  const pendingCount = works.filter((w) => w.status === 'Pending').length;

  // Build official workspace notifications
  const notifications = [];
  if (announcement?.text) {
    notifications.push({
      id: `ann-${announcement.id || announcement.date}`,
      category: 'Official Notice',
      tone: 'gold',
      title: 'Team Announcement',
      detail: announcement.text,
      meta: `${announcement.by} • ${announcement.date}`,
      targetTab: 'overview'
    });
  }
  myTasks
    .filter((t) => t.status !== 'Done')
    .slice(0, 5)
    .forEach((t) => {
      notifications.push({
        id: `task-${t.id}-${t.status}`,
        category: `${t.priority || 'Medium'} Priority Task`,
        tone: t.priority === 'High' ? 'danger' : 'navy',
        title: t.title,
        detail: `Status: ${t.status} • Due ${t.due}`,
        meta: isAdmin ? `Assigned to ${t.assigneeName}` : 'Assigned by Sai Rahul',
        targetTab: 'tasks'
      });
    });
  if (isAdmin) {
    works
      .filter((w) => w.status === 'Pending')
      .slice(-5)
      .reverse()
      .forEach((w) => {
        notifications.push({
          id: `review-${w.id}`,
          category: 'Pending Review',
          tone: 'warning',
          title: w.title,
          detail: `${w.pillar} • ${w.topic}`,
          meta: `Submitted by ${w.ownerName} • ${w.date}`,
          targetTab: 'admin'
        });
      });
  } else {
    works
      .filter((w) => w.ownerId === currentUser.id && (w.status === 'Approved' || w.status === 'Revision'))
      .slice(-5)
      .reverse()
      .forEach((w) => {
        notifications.push({
          id: `work-${w.id}-${w.status}-${w.feedback || ''}`,
          category: w.status === 'Approved' ? 'Approved Deliverable' : 'Revision Requested',
          tone: w.status === 'Approved' ? 'success' : 'danger',
          title: w.title,
          detail: w.feedback ? `Admin Note: ${w.feedback}` : `${w.pillar} • ${w.topic}`,
          meta: `Reviewed • ${w.date}`,
          targetTab: 'worklog'
        });
      });
  }

  const unreadNotifCount = notifications.filter((n) => !readNotifIds.includes(n.id)).length;

  const markAllNotificationsRead = () => {
    const allIds = notifications.map((n) => n.id);
    const merged = Array.from(new Set([...readNotifIds, ...allIds]));
    setReadNotifIds(merged);
    try {
      localStorage.setItem(`plexar_read_notifs_${currentUser.id}`, JSON.stringify(merged));
    } catch (e) {
      // ignore storage errors
    }
  };

  const handleNotificationClick = (n) => {
    if (!readNotifIds.includes(n.id)) {
      const merged = [...readNotifIds, n.id];
      setReadNotifIds(merged);
      try {
        localStorage.setItem(`plexar_read_notifs_${currentUser.id}`, JSON.stringify(merged));
      } catch (e) {
        // ignore storage errors
      }
    }
    setNotifOpen(false);
    switchDashTab(n.targetTab);
  };

  const titles = {
    overview: ['Dashboard Overview', `Welcome back, ${currentUser.name}`],
    upload: ['Upload Work', 'Submit completed deliverables for Team Leader review'],
    worklog: ['Work History', 'All team uploads and approval status'],
    pending: ['Pending', 'Pending reviews, revision items, and missing topics'],
    pillars: ['3 Content Pillars', 'Awareness Content, Educational Categories & Infotainment'],
    tasks: [
      isAdmin ? 'Assigned Tasks' : 'My Tasks',
      isAdmin ? 'All tasks assigned across the team' : 'Tasks assigned by Team Leader (Sai Rahul)'
    ],
    team: ['Team Members', 'Core leadership & active profiles'],
    catalog: ['Content Library', 'Searchable catalog of all 3 PDF blueprints'],
    profile: ['My Profile', 'Manage your name and workspace bio'],
    admin: ['Admin Portal — Sai Rahul', 'Approve uploads, assign tasks, and export reports']
  };
  const [topbarTitle, topbarSub] = titles[activeTab] || ['Dashboard', ''];

  // Actions
  const handleUploadWork = async (payload) => {
    try {
      const res = await worksAPI.create(payload);
      setWorks((prev) => [...prev, res.work]);
      switchDashTab('worklog');
      showToast('Work uploaded and shared with everyone!');
    } catch (err) {
      showToast(err.message);
      throw err;
    }
  };

  const handleUpdateWorkStatus = async (id, status, feedback) => {
    try {
      const payload = feedback !== undefined ? { status, feedback } : { status };
      const res = await worksAPI.update(id, payload);
      setWorks((prev) => prev.map((w) => (w.id === id ? res.work : w)));
      if (previewWork?.id === id) setPreviewWork(null);
      showToast(`Submission marked as ${status}.`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleReviewPrompt = (w) => {
    const note = window.prompt(`Optional feedback for ${w.ownerName} (${w.status}):`, w.feedback || '');
    if (note === null) return;
    handleUpdateWorkStatus(w.id, w.status, note.trim());
  };

  const handleDeleteWork = async (id) => {
    if (!window.confirm('Remove this work upload?')) return;
    try {
      await worksAPI.remove(id);
      setWorks((prev) => prev.filter((w) => w.id !== id));
      showToast('Upload removed.');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleOpenEditWork = async (w) => {
    if (!w) return;
    if (w.fileData || w.videoUrl || w.selectedPerson || !w.hasFile) {
      setEditingWork(w);
      return;
    }
    try {
      showToast('Loading deliverable details...');
      const res = await worksAPI.getById(w.id);
      if (res?.work) {
        setWorks((prev) => prev.map((item) => (item.id === w.id ? res.work : item)));
        setEditingWork(res.work);
        return;
      }
    } catch (err) {
      showToast(err.message);
    }
    setEditingWork(w);
  };

  const handleEditWork = async (id, payload) => {
    try {
      const res = await worksAPI.update(id, payload);
      setWorks((prev) => prev.map((w) => (w.id === id ? res.work : w)));
      showToast('Deliverable updated!');
    } catch (err) {
      showToast(err.message);
      throw err;
    }
  };

  const handleAttachPdf = (w) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf,image/*,.txt';
    input.onchange = (ev) => {
      const fileObj = ev.target.files?.[0];
      if (!fileObj) return;
      if (fileObj.size > 4 * 1024 * 1024) {
        showToast('File is larger than 4 MB. Please use an External Link for large files.');
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const res = await worksAPI.update(w.id, {
            fileName: fileObj.name,
            fileData: reader.result
          });
          setWorks((prev) => prev.map((item) => (item.id === w.id ? res.work : item)));
          setPreviewWork(res.work);
          showToast('PDF attached and synced to cloud!');
        } catch (err) {
          showToast(err.message);
        }
      };
      reader.readAsDataURL(fileObj);
    };
    input.click();
  };

  const handleUpdateTaskStatus = async (id, status) => {
    try {
      const res = await tasksAPI.updateStatus(id, status);
      if (status === 'Done' || res.deleted) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
        showToast('Task completed and removed!');
      } else {
        setTasks((prev) => prev.map((t) => (t.id === id ? res.task : t)));
        showToast(`Task status updated to ${status}!`);
      }
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAssignTask = async (payload) => {
    try {
      const res = await tasksAPI.create(payload);
      setTasks((prev) => [...prev, res.task]);
      showToast(`Task assigned to ${res.task.assigneeName}!`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handlePostAnnouncement = async (text) => {
    try {
      const res = await announcementsAPI.create(text);
      setAnnouncement(res.announcement);
      showToast('Announcement broadcasted to the team!');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleProfileUpdate = async (id, payload) => {
    try {
      const res = await profilesAPI.update(id, payload);
      if (id === currentUser.id) {
        onUpdateCurrentUser(res.user);
      }
      setUsers((prev) => prev.map((u) => (u.id === id ? res.user : u)));
      showToast('Profile updated!');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleProfileDelete = async (id) => {
    try {
      await profilesAPI.remove(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      if (id === currentUser.id) {
        showToast('Your profile has been removed.');
        onLogout();
      } else {
        showToast('Profile removed.');
      }
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleOpenTopic = (pillarKey, item) => {
    const pillarNames = {
      awareness: 'Awareness Content',
      education: 'Educational Categories',
      infotainment: 'Infotainment'
    };
    const pillarName = pillarNames[pillarKey] || 'Content';
    const norm = (s) => String(s || '').toLowerCase().trim();
    const matching = [...works].reverse().filter((w) => norm(w.topic) === norm(item.title));

    if (matching.length === 1 && (matching[0].fileData || matching[0].videoUrl || matching[0].hasFile)) {
      handleViewWorkFile(matching[0]);
      return;
    }

    setTopicModalContext({
      pillarName,
      title: item.title,
      meta: `${item.num} • ${item.meta}`
    });
  };

  return (
    <div id="dashboard-view">
      <div className="app-shell">
        <aside className="sidebar">
          <div
            className="sidebar-brand"
            onClick={() => navigate('/')}
            style={{ cursor: 'pointer' }}
            title="Go to Landing Page"
          >
            <div className="brand-mark" style={{ width: '36px', height: '36px', fontSize: '16px' }}>
              PS
            </div>
            <div>
              <div className="brand-name" style={{ fontSize: '18px' }}>
                PLEXAR SUTRA
              </div>
              <span className="brand-sub">Team Workspace</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            <div className="nav-section-label">Workspace</div>
            <button
              type="button"
              className={`side-link ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => switchDashTab('overview')}
            >
              <span>Overview</span>
            </button>
            <button
              type="button"
              className={`side-link ${activeTab === 'upload' ? 'active' : ''}`}
              onClick={() => switchDashTab('upload')}
            >
              <span>Upload Work</span>
            </button>
            <button
              type="button"
              className={`side-link ${activeTab === 'worklog' ? 'active' : ''}`}
              onClick={() => switchDashTab('worklog')}
            >
              <span>Work History</span>
            </button>
            <button
              type="button"
              className={`side-link ${activeTab === 'pending' ? 'active' : ''}`}
              onClick={() => switchDashTab('pending')}
            >
              <span>Pending</span>
            </button>
            <button
              type="button"
              className={`side-link ${activeTab === 'pillars' ? 'active' : ''}`}
              onClick={() => switchDashTab('pillars')}
            >
              <span>Pillars</span>
            </button>
            <button
              type="button"
              className={`side-link ${activeTab === 'tasks' ? 'active' : ''}`}
              onClick={() => switchDashTab('tasks')}
            >
              <span>{isAdmin ? 'Assigned Tasks' : 'My Tasks'}</span>
              {unseenTaskCount > 0 && <span className="pill">{unseenTaskCount}</span>}
            </button>
            <button
              type="button"
              className={`side-link ${activeTab === 'team' ? 'active' : ''}`}
              onClick={() => switchDashTab('team')}
            >
              <span>Team Members</span>
            </button>
            <button
              type="button"
              className={`side-link ${activeTab === 'catalog' ? 'active' : ''}`}
              onClick={() => switchDashTab('catalog')}
            >
              <span>Content Library</span>
            </button>
            <button
              type="button"
              className={`side-link ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => switchDashTab('profile')}
            >
              <span>My Profile</span>
            </button>

            {isAdmin && (
              <div>
                <div className="nav-section-label">Team Leader</div>
                <button
                  type="button"
                  className={`side-link ${activeTab === 'admin' ? 'active' : ''}`}
                  onClick={() => switchDashTab('admin')}
                >
                  <span>Admin Portal</span>
                </button>
              </div>
            )}
          </nav>

          <div className="sidebar-footer">
            <div className="user-chip">
              <div className="user-chip-avatar" style={{ overflow: 'hidden' }}>
                <UserAvatar user={currentUser} avatarVersion={avatarVersion} />
              </div>
              <div className="user-chip-info">
                <div className="user-chip-name">{currentUser.name}</div>
                <div className="user-chip-role">
                  {isAdmin
                    ? 'Team Leader (Admin)'
                    : currentUser.role === 'Guest'
                      ? 'Guest User'
                      : 'Team Member'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ flex: 1 }}
                onClick={() => navigate('/')}
              >
                Home
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ flex: 1 }}
                onClick={onLogout}
              >
                Log Out
              </button>
            </div>
          </div>
        </aside>

        <main className="app-main">
          <div className="topbar">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '2px',
                  fontSize: '12px',
                  color: 'var(--muted)'
                }}
              >
                {activeTab !== 'overview' && (
                  <button
                    type="button"
                    className="btn btn-outline-dark btn-sm"
                    style={{ padding: '2px 8px', fontSize: '11px' }}
                    onClick={() => switchDashTab('overview')}
                  >
                    &larr; Overview
                  </button>
                )}
                <span>
                  <a
                    href="#top"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/');
                    }}
                    style={{ color: 'var(--navy)', fontWeight: 600 }}
                  >
                    Plexar Sutra
                  </a>{' '}
                  &rsaquo; <span>{topbarTitle}</span>
                </span>
              </div>
              <h2>{topbarTitle}</h2>
              <div className="topbar-sub">{topbarSub}</div>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', position: 'relative' }}>
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="btn btn-outline-dark btn-sm notif-trigger"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  title="Official Workspace Notifications"
                >
                  <span aria-hidden="true">&#128276;</span>
                  <span>Notifications</span>
                  {unreadNotifCount > 0 && <span className="notif-count">{unreadNotifCount}</span>}
                </button>

                {notifOpen && (
                  <div className="notif-popover">
                    <div className="notif-popover-header">
                      <div>
                        <div className="notif-popover-title">Official Notifications</div>
                        <div className="notif-popover-sub">
                          {unreadNotifCount > 0
                            ? `${unreadNotifCount} unread update${unreadNotifCount === 1 ? '' : 's'}`
                            : 'All caught up'}
                        </div>
                      </div>
                      {unreadNotifCount > 0 && (
                        <button
                          type="button"
                          className="notif-mark-read"
                          onClick={markAllNotificationsRead}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="notif-list">
                      {notifications.length ? (
                        notifications.map((n) => {
                          const isUnread = !readNotifIds.includes(n.id);
                          return (
                            <button
                              key={n.id}
                              type="button"
                              className={`notif-item ${isUnread ? 'unread' : ''}`}
                              onClick={() => handleNotificationClick(n)}
                            >
                              <div className="notif-item-top">
                                <span className={`notif-tag tone-${n.tone}`}>{n.category}</span>
                                {isUnread && <span className="notif-unread-dot" />}
                              </div>
                              <div className="notif-item-title">{n.title}</div>
                              <div className="notif-item-detail">{n.detail}</div>
                              <div className="notif-item-meta">{n.meta}</div>
                            </button>
                          );
                        })
                      ) : (
                        <div className="notif-empty">No official notifications right now.</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => switchDashTab('pillars')}
              >
                3 Pillars
              </button>
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => switchDashTab('catalog')}
              >
                Content Library
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => switchDashTab('upload')}
              >
                + Upload Work
              </button>
            </div>
          </div>

          <div className="app-content">
            {announcement && announcement.text && (
              <div className="announcement-bar">
                <div className="announcement-content">
                  <span className="announcement-badge">Official Notice</span>
                  <span className="announcement-text">{announcement.text}</span>
                </div>
                <span className="announcement-meta">
                  Issued by {announcement.by} &bull; {announcement.date}
                </span>
              </div>
            )}

            {activeTab === 'overview' && (
              <OverviewTab
                works={works}
                coreMembers={coreMembers}
                onOpenWorkHistory={(status) => {
                  setWorkFilterStatus(status || 'all');
                  switchDashTab('worklog');
                }}
                onOpenPillarUploads={(p) => {
                  setActivePillarView(p);
                  switchDashTab('pillars');
                }}
                onSwitchTab={switchDashTab}
                onViewWorkFile={handleViewWorkFile}
              />
            )}

            {activeTab === 'upload' && (
              <UploadWorkTab
                currentUser={currentUser}
                prefillContext={uploadPrefill}
                onUploadWork={handleUploadWork}
                showToast={showToast}
              />
            )}

            {activeTab === 'worklog' && (
              <WorkHistoryTab
                works={works}
                currentUser={currentUser}
                searchQuery={workSearch}
                statusFilter={workFilterStatus}
                onSearchChange={setWorkSearch}
                onStatusFilterChange={setWorkFilterStatus}
                onClearFilters={() => {
                  setWorkSearch('');
                  setWorkFilterStatus('all');
                }}
                onBack={() => switchDashTab(prevTab !== activeTab ? prevTab : 'overview')}
                onViewWorkFile={handleViewWorkFile}
                onUpdateStatusInline={(id, status) => handleUpdateWorkStatus(id, status)}
                onReviewPrompt={handleReviewPrompt}
                onEditWork={handleOpenEditWork}
                onDeleteWork={handleDeleteWork}
              />
            )}

            {activeTab === 'pending' && (
              <PendingTab
                works={works}
                currentUser={currentUser}
                onViewWorkFile={handleViewWorkFile}
                onUpdateStatusInline={(id, status) => handleUpdateWorkStatus(id, status)}
                onEditWork={handleOpenEditWork}
                onDeleteWork={handleDeleteWork}
                onUploadMissing={(pillar, topic) => {
                  setUploadPrefill({ pillar, topic });
                  switchDashTab('upload');
                }}
              />
            )}

            {activeTab === 'pillars' && (
              <PillarsTab
                works={works}
                currentUser={currentUser}
                activePillarView={activePillarView}
                onSelectPillar={setActivePillarView}
                onUploadHere={(pillar, topic = '') => {
                  setUploadPrefill({ pillar, topic });
                  switchDashTab('upload');
                }}
                onViewWorkFile={handleViewWorkFile}
                onAttachPdf={handleAttachPdf}
                onEditWork={handleOpenEditWork}
                onDeleteWork={handleDeleteWork}
              />
            )}

            {activeTab === 'tasks' && (
              <TasksTab
                tasks={tasks}
                currentUser={currentUser}
                onUpdateTaskStatus={handleUpdateTaskStatus}
              />
            )}

            {activeTab === 'team' && (
              <TeamMembersTab
                coreMembers={coreMembers}
                currentUser={currentUser}
                works={works}
                avatarVersion={avatarVersion}
                onAvatarChange={() => setAvatarVersion((v) => v + 1)}
                onProfileUpdate={handleProfileUpdate}
                onFilterWorkByMember={(name) => {
                  setWorkSearch(name);
                  setWorkFilterStatus('all');
                  switchDashTab('worklog');
                }}
              />
            )}

            {activeTab === 'catalog' && (
              <ContentLibraryTab works={works} onOpenTopic={handleOpenTopic} />
            )}

            {activeTab === 'profile' && (
              <ProfileTab
                currentUser={currentUser}
                works={works}
                tasks={tasks}
                avatarVersion={avatarVersion}
                onAvatarChange={() => setAvatarVersion((v) => v + 1)}
                onProfileUpdate={handleProfileUpdate}
                onProfileDelete={handleProfileDelete}
                showToast={showToast}
              />
            )}

            {activeTab === 'admin' && isAdmin && (
              <AdminPortalTab
                works={works}
                tasks={tasks}
                users={users}
                coreMembers={coreMembers}
                announcement={announcement}
                onViewWorkFile={handleViewWorkFile}
                onReviewWork={handleUpdateWorkStatus}
                onAssignTask={handleAssignTask}
                onPostAnnouncement={handlePostAnnouncement}
                showToast={showToast}
              />
            )}
          </div>
        </main>
      </div>

      <FilePreviewModal
        work={previewWork}
        currentUser={currentUser}
        onClose={() => setPreviewWork(null)}
        onReview={handleUpdateWorkStatus}
      />

      <EditWorkModal
        work={editingWork}
        onClose={() => setEditingWork(null)}
        onSave={handleEditWork}
        showToast={showToast}
      />

      <TopicDeliverablesModal
        context={topicModalContext}
        works={works}
        currentUser={currentUser}
        onClose={() => setTopicModalContext(null)}
        onOpenFullPreview={handleViewWorkFile}
        onDeleteWork={handleDeleteWork}
        onStartWork={(ctx) => {
          setTopicModalContext(null);
          setUploadPrefill({ pillar: ctx.pillarName, topic: ctx.title });
          switchDashTab('upload');
        }}
        showToast={showToast}
      />
    </div>
  );
}
