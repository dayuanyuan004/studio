import React, { useState, useRef, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Studio from './components/Studio';
import Works from './pages/Works';
import Devices from './pages/Devices';
import Profile from './pages/Profile';
import CameraView from './components/CameraView';
import MimicFlow from './components/MimicFlow';
import WorkPreview from './components/WorkPreview';
import MyMotions from './pages/MyMotions';
import MyVoice from './pages/MyVoice';
import MyMusic from './pages/MyMusic';
import VoiceCreation from './pages/VoiceCreation';
import CreativeSquare from './pages/CreativeSquare';
import Collections from './pages/Collections';
import Comments from './pages/Comments';
import PublishEditor from './pages/PublishEditor';
import TaskCenter from './pages/TaskCenter'; 
import MaterialSquare from './pages/MaterialSquare'; 
import Skills from './pages/Skills';
import Remote from './pages/Remote';
import Wallet from './pages/Wallet';
import { Work, WorkStatus, FeedItem, TimelineClip, Device, RobotModel, DeploymentStatus, BackgroundTask } from './types';
import { Check, Loader2, Maximize2, Activity, ChevronRight, GripHorizontal, ArrowDown } from 'lucide-react';

// --- Expanded Mock Data with Tags and More Local Items ---
const INITIAL_VOICES = [
  // Local Items
  { id: 'v_local_1', title: '我的录音 01', text: '自定义录音内容...', duration: '00:10', type: 'local', subType: 'custom', isCollected: false, tags: [] },
  { id: 'v_local_2', title: 'TTS 生成语音 02', text: '欢迎光临体验店...', duration: '00:05', type: 'local', subType: 'custom', isCollected: false, tags: [] },
  { id: 'v_local_3', title: '会议记录摘要', text: '关于下季度产品规划...', duration: '01:20', type: 'local', subType: 'custom', isCollected: false, tags: [] },
  { id: 'v_local_4', title: '给孩子的睡前故事', text: '很久很久以前...', duration: '05:00', type: 'local', subType: 'custom', isCollected: false, tags: [] },
  { id: 'v_local_5', title: '我的自言自语', text: '今天天气真不错...', duration: '00:15', type: 'local', subType: 'custom', isCollected: false, tags: [] },
  { id: 'v_local_6', title: '测试语音 A', text: '一二三四五...', duration: '00:03', type: 'local', subType: 'custom', isCollected: false, tags: [] },
  
  // Online Items
  { id: 'v_online_1', title: '欢迎光临', text: '欢迎光临 Galbot 体验店', duration: '00:03', type: 'online', isCollected: true, tags: ['推荐', '迎宾', '热门'] },
  { id: 'v_online_2', title: '介绍产品', text: '这是我们最新的 R1 机器人...', duration: '00:15', type: 'online', isCollected: false, tags: ['解说', '商务'] },
  { id: 'v_online_3', title: '展厅引导', text: '请跟我往这边走，参观核心展区。', duration: '00:08', type: 'online', isCollected: false, tags: ['解说', '迎宾'] },
  { id: 'v_online_4', title: '告别语', text: '感谢您的光临，祝您生活愉快。', duration: '00:05', type: 'online', isCollected: false, tags: ['迎宾', '情感'] },
  { id: 'v_online_5', title: '儿童互动', text: '小朋友你好呀，要不要吃糖果？', duration: '00:06', type: 'online', isCollected: true, tags: ['角色', '情感', '推荐'] },
  { id: 'v_online_6', title: '诗歌朗诵', text: '床前明月光，疑是地上霜...', duration: '00:20', type: 'online', isCollected: false, tags: ['情感', '解说'] },
  { id: 'v_online_7', title: '东北话问候', text: '大兄弟，干哈呢？', duration: '00:04', type: 'online', isCollected: false, tags: ['方言', '热门'] },
];

const INITIAL_MUSIC = [
  // Local Items
  { id: 'm_local_1', title: '我的录音 001', author: '我', duration: '00:45', type: 'local', subType: 'custom', isCollected: false, tags: [] },
  { id: 'm_local_2', title: '吉他独奏录音', author: '我', duration: '02:30', type: 'local', subType: 'custom', isCollected: false, tags: [] },
  { id: 'm_local_3', title: '下雨的声音', author: '环境音', duration: '05:00', type: 'local', subType: 'custom', isCollected: false, tags: [] },
  { id: 'm_local_4', title: '钢琴练习曲', author: '我', duration: '01:15', type: 'local', subType: 'custom', isCollected: false, tags: [] },
  { id: 'm_local_5', title: '街头采样', author: '我', duration: '00:25', type: 'local', subType: 'custom', isCollected: false, tags: [] },

  // Online Items
  { id: 'm_online_2', title: '舒缓背景音', author: 'System', duration: '02:10', type: 'online', isCollected: true, tags: ['推荐', '氛围', '热门'] },
  { id: 'm_online_3', title: '赛博朋克节奏', author: 'FutureSound', duration: '03:45', type: 'online', isCollected: false, tags: ['电子', '热门'] },
  { id: 'm_online_4', title: '轻快爵士', author: 'JazzCafe', duration: '01:30', type: 'online', isCollected: false, tags: ['流行', '氛围'] },
  { id: 'm_online_5', title: '紧张倒计时', author: 'SoundEffects', duration: '00:30', type: 'online', isCollected: false, tags: ['氛围', '电子'] },
  { id: 'm_online_6', title: '古风韵律', author: '东方乐器', duration: '04:12', type: 'online', isCollected: false, tags: ['古典', '推荐'] },
  { id: 'm_online_7', title: '摇滚风暴', author: 'RockStar', duration: '03:10', type: 'online', isCollected: false, tags: ['摇滚', '热门'] },
];

const INITIAL_MOTIONS = [
    // Local Items
    { id: 'mo_local_1', name: 'R1 热情挥手', duration: '00:04', date: '2023-10-27', type: 'local', format: 'bvh', isCollected: false, tags: [] },
    { id: 'mo_local_2', name: '伸懒腰', duration: '00:06', date: '2023-10-26', type: 'local', format: 'bvh', isCollected: false, tags: [] },
    { id: 'mo_local_3', name: '坐下休息', duration: '00:10', date: '2023-10-25', type: 'local', format: 'bvh', isCollected: false, tags: [] },
    { id: 'mo_local_4', name: '高兴拍手', duration: '00:03', date: '2023-10-24', type: 'local', format: 'bvh', isCollected: false, tags: [] },
    { id: 'mo_local_5', name: '点头确认', duration: '00:02', date: '2023-10-23', type: 'local', format: 'bvh', isCollected: false, tags: [] },

    // Online Items
    { id: 'mo_online_1', name: '蹲下观察', duration: '00:05', date: '2023-10-25', type: 'online', format: 'bvh', isCollected: false, tags: ['常用', '剧情'] },
    { id: 'mo_online_2', name: '机械舞步 A', duration: '00:12', date: '2023-10-20', type: 'online', format: 'bvh', isCollected: true, tags: ['推荐', '舞蹈', '热门'] },
    { id: 'mo_online_3', name: '鞠躬致意', duration: '00:03', date: '2023-10-18', type: 'online', format: 'bvh', isCollected: false, tags: ['常用', '推荐'] },
    { id: 'mo_online_4', name: '开心转圈', duration: '00:08', date: '2023-10-15', type: 'online', format: 'bvh', isCollected: false, tags: ['舞蹈', '情感'] },
    { id: 'mo_online_5', name: '战斗姿态', duration: '00:06', date: '2023-10-10', type: 'online', format: 'bvh', isCollected: true, tags: ['战斗', '热门'] },
    { id: 'mo_online_6', name: '倒地装死', duration: '00:05', date: '2023-10-08', type: 'online', format: 'bvh', isCollected: false, tags: ['剧情', '整活'] },
];

const INITIAL_DEVICES: Device[] = [
    { id: 'd1', name: 'R1 工作室 01号', serialNumber: 'SN-GAL-2345', status: '在线', model: RobotModel.R1, battery: 82 },
    { id: 'd2', name: 'R1 展厅演示机', serialNumber: 'SN-GAL-9876', status: '在线', model: RobotModel.R1, battery: 45 },
    { id: 'd3', name: 'R1 备用机', serialNumber: 'SN-GAL-1122', status: '离线', model: RobotModel.R1, battery: 0 },
];

const INITIAL_TIMELINE_1: TimelineClip[] = [
    { id: 'c1', trackId: 'motion', startTime: 0, duration: 4, name: 'R1 热情挥手', color: 'bg-blue-500', materialId: 'mo_local_1' },
    { id: 'c2', trackId: 'audio', startTime: 0, duration: 10, name: '舒缓背景音', color: 'bg-purple-500', materialId: 'm_online_2' }
];

const INITIAL_WORKS: Work[] = [
  { id: '1', title: 'Galbot Dance 981', thumbnail: '', status: WorkStatus.Completed, lastModified: '1天前', publishTime: '2023-10-28', duration: '01:20', author: '用户', timeline: INITIAL_TIMELINE_1, isDeployed: true, style: 'wave' },
  { id: '2', title: '迎宾动作草稿', thumbnail: '', status: WorkStatus.Draft, lastModified: '2天前', createTime: '2023-10-26', duration: '00:30', author: '用户', timeline: [], isDeployed: false, style: 'groove' },
  { id: '3', title: '迎宾接待标准流程', thumbnail: '', status: WorkStatus.Completed, lastModified: '3天前', publishTime: '2023-10-25', duration: '00:45', author: '用户', timeline: [], isDeployed: false, style: 'groove' },
  { id: '4', title: '展厅巡逻逻辑', thumbnail: '', status: WorkStatus.Draft, lastModified: '5天前', createTime: '2023-10-23', duration: '02:00', author: '用户', timeline: [], isDeployed: false, style: 'wave' },
  { id: '5', title: '儿童节特辑表演', thumbnail: '', status: WorkStatus.Completed, lastModified: '1周前', publishTime: '2023-10-20', duration: '03:15', author: '用户', timeline: [], isDeployed: false, style: 'wave' },
  { id: '6', title: '充电归位动作', thumbnail: '', status: WorkStatus.Draft, lastModified: '1周前', createTime: '2023-10-19', duration: '00:15', author: '用户', timeline: [], isDeployed: false, style: 'groove' },
  { id: '7', title: '错误报警反馈', thumbnail: '', status: WorkStatus.Draft, lastModified: '2周前', createTime: '2023-10-12', duration: '00:05', author: '用户', timeline: [], isDeployed: false, style: 'wave' },
];

const INITIAL_FEED: FeedItem[] = [
    { 
        id: 'f1', title: 'Galbot 迎宾舞蹈', author: '官方', likes: 12000, comments: '320', desc: '最新的迎宾动作模版。', music: 'Galbot Theme', duration: '00:45', isLiked: false, tags: ['推荐', '迎宾', '热门'],
        timeline: [
            { id: 'ft1', trackId: 'motion', startTime: 0, duration: 5, name: '鞠躬致意', color: 'bg-blue-500', materialId: 'mo_online_3' },
            { id: 'ft2', trackId: 'audio', startTime: 0, duration: 15, name: '欢迎光临', color: 'bg-purple-500', materialId: 'v_online_1' }
        ]
    },
    { 
        id: 'f2', title: '机械舞步教学', author: 'RobotMaster', likes: 8500, comments: '150', desc: '分解动作教学。', music: 'Robo Funk', duration: '01:10', isLiked: false, tags: ['推荐', '舞蹈', '热门'],
        timeline: [
            { id: 'ft3', trackId: 'motion', startTime: 0, duration: 12, name: '机械舞步 A', color: 'bg-blue-500', materialId: 'mo_online_2' },
            { id: 'ft4', trackId: 'audio', startTime: 0, duration: 12, name: '赛博朋克节奏', color: 'bg-purple-500', materialId: 'm_online_3' }
        ]
    },
    { id: 'f3', title: '太极拳演示', author: '传统文化实验室', likes: 5400, comments: '88', desc: '慢动作太极拳，展现平衡能力。', music: '高山流水', duration: '02:30', isLiked: true, tags: ['推荐', '剧情', '科技'], timeline: [] },
    { id: 'f4', title: '咖啡制作流程', author: 'BaristaBot', likes: 3200, comments: '45', desc: '模拟咖啡制作的手部精细动作。', music: 'Jazz Lounge', duration: '01:45', isLiked: false, tags: ['剧情', '生活', '科技'], timeline: [] },
    { id: 'f5', title: '街舞 Battle', author: 'DanceCrew', likes: 9800, comments: '210', desc: '高难度地板动作挑战。', music: 'HipHop Beat', duration: '01:20', isLiked: false, tags: ['舞蹈', '热门', '推荐'], timeline: [] },
    { id: 'f6', title: '家庭清洁指南', author: 'LifeHacker', likes: 4100, comments: '60', desc: '扫地、擦窗户的动作集合。', music: 'Cleaning Up', duration: '03:00', isLiked: true, tags: ['剧情', '整活'], timeline: [] },
    { id: 'f7', title: '科目三', author: '热舞社', likes: 15600, comments: '520', desc: '全网最火魔性舞蹈适配版。', music: 'DJ S3', duration: '00:50', isLiked: false, tags: ['推荐', '舞蹈', '热门'], timeline: [] },
    { id: 'f8', title: '端茶倒水', author: '生活小助手', likes: 2300, comments: '45', desc: '家庭服务场景基础动作。', music: 'Daily Life', duration: '01:15', isLiked: false, tags: ['推荐', '生活'], timeline: [] },
    { id: 'f9', title: '诗朗诵：海燕', author: '文学社', likes: 4100, comments: '60', desc: '配合语音的高昂肢体语言。', music: 'Storm', duration: '02:00', isLiked: false, tags: ['推荐', '剧情'], timeline: [] },
    { id: 'f10', title: '故障艺术', author: 'GlitchArt', likes: 8900, comments: '110', desc: '赛博朋克风格的故障抽搐舞。', music: 'Cyber Glitch', duration: '00:30', isLiked: true, tags: ['推荐', '整活', '科技'], timeline: [] },
];

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard'); // 'dashboard' maps to 'Performance' tab
  const [lastPage, setLastPage] = useState('dashboard');
  const [currentWorkId, setCurrentWorkId] = useState<string | null>(null);
  
  const [globalToast, setGlobalToast] = useState<string | null>(null);
  // Multi-tasking state
  const [backgroundTasks, setBackgroundTasks] = useState<BackgroundTask[]>([]);

  // Floating Window State (Init relative to app container)
  const [floatPos, setFloatPos] = useState({ x: 280, y: 100 }); 
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const dragOffset = useRef({ x: floatPos.x, y: floatPos.y });
  const appContainerRef = useRef<HTMLDivElement>(null);

  // Data State
  const [devices, setDevices] = useState<Device[]>(INITIAL_DEVICES);
  const [activeDeviceIds, setActiveDeviceIds] = useState<string[]>(['d1']);
  const [deviceDeployments, setDeviceDeployments] = useState<Record<string, DeploymentStatus>>({});
  const [allVoices, setAllVoices] = useState<any[]>(INITIAL_VOICES);
  const [allMusic, setAllMusic] = useState<any[]>(INITIAL_MUSIC);
  const [allMotions, setAllMotions] = useState<any[]>(INITIAL_MOTIONS);
  const [myWorks, setMyWorks] = useState<Work[]>(INITIAL_WORKS);
  const [feedItems, setFeedItems] = useState<FeedItem[]>(INITIAL_FEED);
  const [collectedFeedIds, setCollectedFeedIds] = useState<string[]>([]);
  
  // Profile Device Preview State
  const [previewDeviceId, setPreviewDeviceId] = useState<string | null>(null);

  // Gesture State
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const mainNavPages = ['creative', 'dashboard', 'skills', 'remote', 'profile'];

  // Global Task Processor
  useEffect(() => {
      const interval = setInterval(() => {
          setBackgroundTasks(prevTasks => {
              const active = prevTasks.some(t => t.status === 'processing');
              if (!active) return prevTasks;

              return prevTasks.map(task => {
                  if (task.status === 'processing') {
                      // Target: 60 seconds (1 minute)
                      const increment = 0.167; 
                      const newProgress = Math.min(100, task.progress + increment);
                      if (newProgress >= 100) {
                          showToast(`任务完成: ${task.name}`);
                          return { ...task, progress: 100, status: 'done' };
                      }
                      return { ...task, progress: newProgress };
                  }
                  return task;
              });
          });
      }, 100);
      return () => clearInterval(interval);
  }, []);

  const showToast = (msg: string) => {
      setGlobalToast(msg);
      setTimeout(() => setGlobalToast(null), 3000);
  };

  const handleStopTask = (deviceId: string) => {
      setDeviceDeployments(prev => {
          const next = { ...prev };
          delete next[deviceId];
          return next;
      });
      showToast('任务已终止，手动控制激活');
  };

  // Drag Handlers
  const handleDragStart = (e: React.TouchEvent | React.MouseEvent) => {
      e.stopPropagation(); // Stop propagation to prevent page swipes
      isDragging.current = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      dragStart.current = { x: clientX, y: clientY };
      dragOffset.current = { x: floatPos.x, y: floatPos.y };
  };

  const handleDragMove = (e: React.TouchEvent | React.MouseEvent) => {
      if (!isDragging.current) return;
      e.stopPropagation();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      let newX = dragOffset.current.x + (clientX - dragStart.current.x);
      let newY = dragOffset.current.y + (clientY - dragStart.current.y);
      
      // Constrain within the container (approximate 400px width for mobile sim)
      const containerWidth = appContainerRef.current?.clientWidth || window.innerWidth;
      const containerHeight = appContainerRef.current?.clientHeight || window.innerHeight;
      
      newX = Math.max(10, Math.min(containerWidth - 90, newX));
      newY = Math.max(60, Math.min(containerHeight - 100, newY));
      
      setFloatPos({ x: newX, y: newY });
  };

  const handleDragEnd = () => { isDragging.current = false; };
  const handleFloatingClick = () => { handleNavigate('task-center'); }; 

  const handleNavigate = (page: string, id?: string) => {
      setLastPage(currentPage);
      setCurrentPage(page);
      if (id !== undefined) setCurrentWorkId(id); 
      // Important: Reset currentWorkId for creation flows if no ID is passed
      else if ((page === 'studio' || page === 'mimic-flow') && !id) setCurrentWorkId(null); 
  };

  const handleBack = () => {
      if (currentPage === 'studio') {
          // If we came from Creative Preview (Template), go back to it
          if (lastPage === 'creative-preview') { 
              handleNavigate('creative-preview', currentWorkId || undefined); 
              return; 
          }
          if (lastPage === 'creative') { handleNavigate('creative', currentWorkId || undefined); return; }
          if (currentWorkId) { handleNavigate('works'); return; }
          handleNavigate('dashboard'); return;
      }
      if (currentPage === 'creative-preview') { handleNavigate('creative'); return; }
      
      // Back logic for sub-pages of Performance Tab
      if (['works', 'my-motions', 'my-music', 'my-voice', 'task-center', 'mimic-flow', 'wallet'].includes(currentPage)) {
          handleNavigate('dashboard');
          return;
      }

      // Default fallback
      if (lastPage) handleNavigate(lastPage); else handleNavigate('dashboard');
  };

  // --- Swiping Navigation Logic ---
  const handleTouchStart = (e: React.TouchEvent) => {
      if ((e.target as HTMLElement).closest('.floating-capsule')) return;
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
      if ((e.target as HTMLElement).closest('.floating-capsule')) return;
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaX = touchEndX - touchStartX.current;
      const deltaY = Math.abs(touchEndY - touchStartY.current);

      const SWIPE_THRESHOLD = 50;
      if (deltaY > 100) return;

      if (mainNavPages.includes(currentPage) && Math.abs(deltaX) > SWIPE_THRESHOLD) {
          const currentIndex = mainNavPages.indexOf(currentPage);
          if (deltaX > 0 && currentIndex > 0) {
              handleNavigate(mainNavPages[currentIndex - 1]); 
          } else if (deltaX < 0 && currentIndex < mainNavPages.length - 1) {
              handleNavigate(mainNavPages[currentIndex + 1]); 
          }
          return;
      }
      
      if (!mainNavPages.includes(currentPage) && touchStartX.current < 40 && deltaX > 40 && deltaY < 40) {
          handleBack();
      }
  };

  const activeProcessingTasks = backgroundTasks.filter(t => t.status === 'processing');

  const renderPage = () => {
    const pageContent = (() => {
      switch (currentPage) {
        // --- Tab 1: Inspiration ---
        case 'creative': return <CreativeSquare onNavigate={handleNavigate} feedItems={feedItems} onToggleLike={id => setFeedItems(p => p.map(f => f.id === id ? {...f, isLiked: !f.isLiked, likes: f.isLiked ? f.likes-1 : f.likes+1} : f))} collectedIds={collectedFeedIds} onToggleCollect={id => setCollectedFeedIds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])} />;
        case 'creative-preview': return <CreativeSquare onNavigate={handleNavigate} feedItems={feedItems} onToggleLike={id => setFeedItems(p => p.map(f => f.id === id ? {...f, isLiked: !f.isLiked, likes: f.isLiked ? f.likes-1 : f.likes+1} : f))} collectedIds={collectedFeedIds} onToggleCollect={id => setCollectedFeedIds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])} initialPreviewId={currentWorkId || undefined} />;
        
        // --- Tab 2: Performance (Dashboard) ---
        case 'dashboard': return <Dashboard onNavigate={handleNavigate} activeDeviceIds={activeDeviceIds} devices={devices} />;
        
        // --- Tab 3: Skills ---
        case 'skills': return <Skills onNavigate={handleNavigate} />;

        // --- Tab 4: Remote ---
        case 'remote': return <Remote onBack={() => handleNavigate(lastPage || 'dashboard')} onNavigate={handleNavigate} devices={devices} deviceDeployments={deviceDeployments} onStopTask={handleStopTask} />;

        // --- Tab 5: Profile ---
        case 'profile': 
            // Check if we came from a sidebar menu item
            const sidebarOriginPages = ['collections', 'works-published', 'comments', 'wallet', 'settings', 'help'];
            const shouldOpenSidebar = sidebarOriginPages.includes(lastPage);
            return <Profile 
                onNavigate={handleNavigate} 
                initialShowSidebar={shouldOpenSidebar} 
                devices={devices} 
                deviceDeployments={deviceDeployments}
                previewDeviceId={previewDeviceId} 
            />;
        
        case 'comments': return <Comments onBack={() => handleNavigate('profile')} />;
        case 'collections': return <Collections onBack={() => handleNavigate('profile')} onNavigate={handleNavigate} feedItems={feedItems} collectedIds={collectedFeedIds} onToggleCollect={id => setCollectedFeedIds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])} voiceList={allVoices} musicList={allMusic} motionList={allMotions} />;
        case 'works-published': return <Works 
            onNavigate={handleNavigate} 
            works={myWorks} 
            viewMode='published' 
            onDelete={ids => setMyWorks(p => p.filter(w => Array.isArray(ids) ? !ids.includes(w.id) : w.id !== ids))} 
            onToggleDeploy={id => setMyWorks(p => p.map(w => w.id === id ? {...w, isDeployed: !w.isDeployed} : w))} 
        />;
        case 'wallet': return <Wallet onBack={() => handleNavigate('profile')} />;

        // --- Sub-Features of Performance ---
        case 'studio':
          const workToEdit = myWorks.find(w => w.id === currentWorkId) || feedItems.find(f => f.id === currentWorkId) as any; 
          return <Studio 
            onBack={handleBack} 
            workId={currentWorkId || undefined} 
            initialClips={workToEdit?.timeline} 
            availableMotions={allMotions.filter(m => m.type === 'local')} 
            availableMusic={allMusic.filter(m => m.type === 'local')} 
            availableVoices={allVoices.filter(v => v.type === 'local')} 
            onSave={(id, cl, t) => {
                const now = new Date();
                const newWork: Work = { 
                    id: id || `w_${Date.now()}`, 
                    title: t || '新作品', 
                    thumbnail: '', 
                    status: WorkStatus.Draft, // Edited work reverts to Draft
                    lastModified: '刚刚', 
                    createTime: new Date().toLocaleDateString(),
                    duration: '00:30', 
                    author: '用户', 
                    timeline: cl, 
                    isDeployed: false, 
                    style: 'wave' 
                };
                if (id && !feedItems.some(f => f.id === id)) setMyWorks(p => p.map(w => w.id === id ? newWork : w));
                else setMyWorks(p => [newWork, ...p]);
                showToast('保存成功');
                
                // Navigate back
                handleBack();
            }} 
            activeDeviceCount={activeDeviceIds.length} 
            availableDevices={devices.filter(d => d.status === '在线')}
            deviceDeployments={deviceDeployments}
            onDeploy={(ids) => {
              ids.forEach(id => {
                  setDeviceDeployments(p => ({...p, [id]: { workId: currentWorkId || 'temp', title: workToEdit?.title || '作品', type: 'work', timestamp: Date.now() }}));
              });
              if (currentWorkId) {
                  setMyWorks(prev => prev.map(w => w.id === currentWorkId ? { ...w, isDeployed: true } : w));
              }
              // Removed redundant toast here to avoid overlap with Studio's internal toast
            }} 
          />;
        case 'devices': 
            // Return to previous layer (Profile or Dashboard) depending on where user came from
            const devicesReturnPage = lastPage === 'profile' ? 'profile' : 'dashboard';
            return <Devices 
                onBack={() => handleNavigate(devicesReturnPage)} 
                activeDeviceIds={activeDeviceIds} 
                onToggleConnect={(id) => setActiveDeviceIds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])} 
                onSetAll={setActiveDeviceIds} 
                deviceList={devices} 
                onAddDevice={d => setDevices(p => [...p, d])} 
                onDeleteDevice={id => setDevices(p => p.filter(x => x.id !== id))} 
                deviceDeployments={deviceDeployments} 
                onSelectDevice={(id) => {
                    setPreviewDeviceId(id);
                    if (lastPage === 'profile') {
                        handleNavigate('profile');
                    }
                }}
            />;
        case 'my-voice': return <MyVoice onBack={() => handleNavigate('dashboard')} onNavigate={handleNavigate} voiceList={allVoices} onDelete={ids => setAllVoices(p => p.filter(v => !ids.includes(v.id)))} onToggleCollect={id => setAllVoices(p => p.map(v => v.id === id ? {...v, isCollected: !v.isCollected} : v))} onDownload={i => setAllVoices(p => [{...i, id: i.id+'_dl', type: 'local'}, ...p])} onRename={(id, n) => setAllVoices(p => p.map(v => v.id === id ? {...v, title: n} : v))} />;
        case 'voice-creation': return <VoiceCreation onBack={() => handleNavigate('my-voice')} onSave={v => { setAllVoices(p => [v, ...p]); handleNavigate('my-voice'); }} />;
        case 'my-music': return <MyMusic onBack={() => handleNavigate('dashboard')} musicList={allMusic} onDelete={ids => setAllMusic(p => p.filter(m => !ids.includes(m.id)))} onToggleCollect={id => setAllMusic(p => p.map(m => m.id === id ? {...m, isCollected: !m.isCollected} : m))} onDownload={i => setAllMusic(p => [{...i, id: i.id+'_dl', type: 'local'}, ...p])} onRename={(id, n) => setAllMusic(p => p.map(m => m.id === id ? {...m, title: n} : m))} />;
        case 'my-motions': return <MyMotions onBack={() => handleNavigate('dashboard')} onNavigate={handleNavigate} motionList={allMotions} onDelete={id => setAllMotions(p => p.filter(m => Array.isArray(id) ? !id.includes(m.id) : m.id !== id))} devices={devices} activeDeviceIds={activeDeviceIds} initialSelectedId={currentWorkId} onToggleCollect={id => setAllMotions(p => p.map(m => m.id === id ? {...m, isCollected: !m.isCollected} : m))} onDownload={i => setAllMotions(p => [{...i, id: i.id+'_dl', type: 'local'}, ...p])} onRename={(id, n) => setAllMotions(p => p.map(m => m.id === id ? {...m, name: n} : m))} />;
        case 'mimic-flow': 
            const existingTask = backgroundTasks.find(t => t.id === currentWorkId);
            return <MimicFlow 
                onBack={handleBack} 
                existingTask={existingTask}
                onSave={m => { 
                    setAllMotions(p => [m, ...p]); 
                    if (existingTask) {
                        setBackgroundTasks(prev => prev.map(t => t.id === existingTask.id ? { ...t, status: 'saved' } : t));
                    }
                    showToast('动作保存成功'); 
                    handleNavigate('dashboard'); 
                }} 
                onDiscard={() => {
                    if (existingTask) {
                        setBackgroundTasks(prev => prev.map(t => t.id === existingTask.id ? { ...t, status: 'deleted' } : t));
                    }
                    handleNavigate('dashboard');
                }}
                activeDeviceCount={activeDeviceIds.length} 
                availableDevices={devices.filter(d => d.status === '在线')} 
                onStartNewTask={(name) => {
                    const newId = `task_${Date.now()}`;
                    const newTask: BackgroundTask = {
                        id: newId,
                        type: 'mimic',
                        name: name || `动作模拟 ${Date.now()}`,
                        progress: 0,
                        status: 'processing',
                        startTime: '刚刚'
                    };
                    setBackgroundTasks(prev => [newTask, ...prev]);
                    setCurrentWorkId(newId);
                }}
                onMinimize={() => {
                    showToast('后台任务已开始');
                    handleNavigate('dashboard');
                }} 
            />;
        case 'works': return <Works 
            onNavigate={handleNavigate} 
            works={myWorks} 
            viewMode='all' 
            onDelete={ids => setMyWorks(p => p.filter(w => Array.isArray(ids) ? !ids.includes(w.id) : w.id !== ids))} 
            onToggleDeploy={id => setMyWorks(p => p.map(w => w.id === id ? {...w, isDeployed: !w.isDeployed} : w))} 
        />;
        case 'task-center': return <TaskCenter 
            onBack={() => handleNavigate('dashboard')} 
            onNavigate={handleNavigate} 
            tasks={backgroundTasks} 
            onDeleteTask={(id) => {
                setBackgroundTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'deleted' } : t));
            }}
        />;
        case 'work-preview': 
            const work = myWorks.find(w => w.id === currentWorkId);
            return <WorkPreview 
                onBack={handleBack} 
                workId={currentWorkId || '1'} 
                workStatus={work?.status} 
                workTitle={work?.title} 
                animationStyle={work?.style} 
                onPublish={id => handleNavigate('publish-editor', id)} 
                onNavigate={handleNavigate} 
                onDelete={id => { setMyWorks(p => p.filter(w => w.id !== id)); handleBack(); }} 
                availableDevices={devices.filter(d => d.status === '在线')} 
                onDeploy={ids => { 
                    ids.forEach(id => setDeviceDeployments(p => ({...p, [id]: { workId: currentWorkId || 'preview', title: '预览作品', type: 'work', timestamp: Date.now() }}))); 
                    if (currentWorkId) {
                        setMyWorks(prev => prev.map(w => w.id === currentWorkId ? { ...w, isDeployed: true } : w));
                    }
                    // Removed redundant toast here
                }} 
            />;
        case 'publish-editor': return <PublishEditor 
            onBack={() => handleNavigate('works')} 
            workId={currentWorkId || ''} 
            initialTitle={myWorks.find(w => w.id === currentWorkId)?.title || ''} 
            onPublish={(id, d) => { 
                setMyWorks(prev => {
                    const originalIndex = prev.findIndex(w => w.id === id);
                    if (originalIndex === -1) return prev;
                    
                    const originalWork = prev[originalIndex];
                    const publishedWork: Work = { ...originalWork, title: d.title, status: WorkStatus.Completed, publishTime: new Date().toLocaleDateString(), isDeployed: false };
                    const draftCopy: Work = { ...originalWork, id: `copy_${Date.now()}`, title: `${originalWork.title} (备份)`, status: WorkStatus.Draft, createTime: new Date().toLocaleDateString(), lastModified: '刚刚', isDeployed: false };

                    const newWorks = [...prev];
                    newWorks[originalIndex] = publishedWork; 
                    newWorks.unshift(draftCopy); 
                    return newWorks;
                });
                
                setFeedItems(p => [{ id: `pub_${Date.now()}`, title: d.title, author: '我', likes: 0, comments: '0', desc: d.desc, music: 'Original', duration: '00:30', isLiked: false, tags: d.tags || [] }, ...p]); 

                showToast('发布成功'); 
                handleNavigate('works'); 
            }} 
        />;
        case 'material-square': return <MaterialSquare 
            onBack={() => handleNavigate('dashboard')} 
            voiceList={allVoices}
            musicList={allMusic}
            motionList={allMotions}
            onToggleVoiceCollect={id => setAllVoices(p => p.map(v => v.id === id ? {...v, isCollected: !v.isCollected} : v))}
            onToggleMusicCollect={id => setAllMusic(p => p.map(m => m.id === id ? {...m, isCollected: !m.isCollected} : m))}
            onToggleMotionCollect={id => setAllMotions(p => p.map(m => m.id === id ? {...m, isCollected: !m.isCollected} : m))}
            onDownload={(item, type) => {
                if(type === 'voice') setAllVoices(p => [{...item, id: item.id+'_dl', type: 'local'}, ...p]);
                if(type === 'music') setAllMusic(p => [{...item, id: item.id+'_dl', type: 'local'}, ...p]);
                if(type === 'motion') setAllMotions(p => [{...item, id: item.id+'_dl', type: 'local'}, ...p]);
                showToast('下载成功');
            }}
        />;
        case 'camera-mode': case 'camera-selection': return <CameraView onClose={() => handleNavigate('dashboard')} onCapture={() => handleNavigate('studio')} />;
        default: return <Dashboard onNavigate={handleNavigate} activeDeviceIds={activeDeviceIds} devices={devices} />;
      }
    })();

    return (
      <div key={currentPage} className="h-full w-full animate-page-enter">
        {pageContent}
      </div>
    );
  };

  const isFullScreenPage = ['studio', 'camera-mode', 'camera-selection', 'mimic-flow', 'work-preview', 'my-voice', 'my-music', 'my-motions', 'voice-creation', 'comments', 'publish-editor', 'creative-preview', 'task-center', 'material-square', 'remote', 'devices', 'wallet'].includes(currentPage);

  return (
    /* OUTER DESKTOP CONTAINER */
    <div className="w-full flex justify-center items-center min-h-screen bg-[#050505] font-sans">
      
      {/* MOBILE FRAME / APP CONTAINER */}
      <div 
        ref={appContainerRef}
        className="w-full max-w-[430px] h-[100dvh] sm:h-[calc(100vh-40px)] sm:my-5 sm:rounded-[3rem] sm:border-[8px] sm:border-[#1A1A1A] sm:shadow-2xl overflow-hidden relative bg-[#0C0C0C]"
        onTouchStart={handleTouchStart} 
        onTouchEnd={handleTouchEnd}
      >
        {globalToast && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[100] bg-white text-black px-6 py-3 rounded-full shadow-2xl flex items-center animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-none">
                <Check className="w-4 h-4 mr-2 text-green-500" strokeWidth={3} />
                <span className="text-[11px] font-black uppercase tracking-widest">{globalToast}</span>
            </div>
        )}

        {/* Floating Background Task Indicator */}
        {activeProcessingTasks.length > 0 && currentPage !== 'mimic-flow' && currentPage !== 'task-center' && (
            <div 
              className="absolute z-[100] floating-capsule touch-none" 
              style={{ top: floatPos.y, left: floatPos.x }} 
              onTouchStart={handleDragStart} 
              onTouchMove={handleDragMove} 
              onTouchEnd={handleDragEnd} 
              onMouseDown={handleDragStart} 
              onMouseMove={handleDragMove} 
              onMouseUp={handleDragEnd} 
              onClick={handleFloatingClick}
            >
                <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl p-3 shadow-2xl flex flex-col items-center w-24 relative overflow-hidden group cursor-grab active:cursor-grabbing">
                    <div className="relative z-10 flex flex-col items-center text-center">
                        <span className="text-[9px] font-black text-white/90 uppercase tracking-tight mb-1 leading-tight">
                            {activeProcessingTasks.length > 1 ? `${activeProcessingTasks.length} 个任务` : '分析中...'}
                        </span>
                        <span className="text-xl font-black text-cyan-400 font-mono tracking-tighter">{activeProcessingTasks[0].progress.toFixed(0)}%</span>
                    </div>
                    {activeProcessingTasks.length > 1 && (
                        <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    )}
                </div>
            </div>
        )}

        {/* Content Render */}
        <div className="h-full w-full">
           {isFullScreenPage ? renderPage() : (
            <Layout activePage={currentPage} onNavigate={handleNavigate}>
              {renderPage()}
            </Layout>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;