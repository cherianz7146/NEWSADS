import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  CameraIcon, 
  ShieldCheckIcon, 
  ChartBarIcon,
  ExclamationTriangleIcon,
  MapPinIcon,
  BellIcon,
  UserIcon,
  ArrowTrendingUpIcon,
  EyeIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { apiFetch } from '../utils/api';
import ManagerLayout from '../components/ManagerLayout';

const ManagerDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    properties: { total: 0, active: 0, totalCameras: 0 },
    detections: { today: 0, last24h: 0, total: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiFetch('/api/stats/manager');
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch manager stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  const statsCards = [
    { 
      label: 'My Properties', 
      value: stats.properties.total.toString(), 
      icon: MapPinIcon, 
      gradient: 'from-emerald-500 to-teal-600',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      change: '+2.5%',
      changeType: 'increase'
    },
    { 
      label: 'Active Cameras', 
      value: stats.properties.totalCameras.toString(), 
      icon: CameraIcon, 
      gradient: 'from-blue-500 to-cyan-600',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      change: '+5.2%',
      changeType: 'increase'
    },
    { 
      label: 'Detections Today', 
      value: stats.detections.today.toString(), 
      icon: ExclamationTriangleIcon, 
      gradient: 'from-orange-500 to-amber-600',
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-600',
      change: '-12%',
      changeType: 'decrease'
    },
    { 
      label: 'Total Detections', 
      value: stats.detections.total.toString(), 
      icon: ShieldCheckIcon, 
      gradient: 'from-purple-500 to-pink-600',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
      change: '+18%',
      changeType: 'increase'
    },
  ];

  const recentActivity = [
    { time: '2 min ago', event: 'Tiger detected in Field 1', status: 'Deterrent activated', priority: 'high', animal: 'Tiger' },
    { time: '15 min ago', event: 'Wild Boar detected in Field 2', status: 'Monitoring', priority: 'medium', animal: 'Wild Boar' },
    { time: '1 hour ago', event: 'Elephant detected in Field 3', status: 'Deterrent activated', priority: 'high', animal: 'Elephant' },
    { time: '3 hours ago', event: 'Deer detected in Field 1', status: 'No action needed', priority: 'low', animal: 'Deer' },
  ];

  const quickActions = [
    { 
      label: 'Camera Feeds', 
      description: 'View live camera streams',
      icon: CameraIcon, 
      gradient: 'from-blue-500 to-cyan-500',
      path: '/dashboard/cameras'
    },
    { 
      label: 'Detection Reports', 
      description: 'View analytics & insights',
      icon: ChartBarIcon, 
      gradient: 'from-emerald-500 to-teal-500',
      path: '/dashboard/detection-report'
    },
    { 
      label: 'Notifications', 
      description: 'Check recent alerts',
      icon: BellIcon, 
      gradient: 'from-orange-500 to-amber-500',
      path: '/dashboard/notifications'
    },
    { 
      label: 'My Plantation', 
      description: 'Manage your property',
      icon: MapPinIcon, 
      gradient: 'from-purple-500 to-pink-500',
      path: '/dashboard/plantations'
    },
  ];

  return (
    <ManagerLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        {/* Hero Section */}
        <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-3xl mb-8 shadow-2xl">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE2YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00em0wIDI0YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00ek0xMiAxNmMwLTIuMjEgMS43OS00IDQtNHM0IDEuNzkgNCA0LTEuNzkgNC00IDQtNC0xLjc5LTQtNHptMCAyNGMwLTIuMjEgMS43OS00IDQtNHM0IDEuNzkgNCA0LTEuNzkgNC00IDQtNC0xLjc5LTQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-20"></div>
          
          <div className="relative px-8 py-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="relative"
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-20 h-20 rounded-2xl border-4 border-white/30 object-cover shadow-xl"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center border-4 border-white/30 shadow-xl">
                      <UserIcon className="h-10 w-10 text-white" />
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-4 border-white shadow-lg"></div>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <h1 className="text-4xl font-bold text-white mb-2">
                    Welcome back, {user?.name}! 👋
                  </h1>
                  <p className="text-emerald-100 text-lg font-medium">
                    Monitor your property and wildlife detections in real-time
                  </p>
                  {user?.userId && (
                    <p className="text-emerald-200/80 text-sm mt-2 font-mono">
                      ID: {user.userId}
                    </p>
                  )}
                </motion.div>
              </div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="hidden lg:block"
              >
                <div className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/30 shadow-2xl">
                  <p className="text-sm text-emerald-100 mb-1 font-medium">System Status</p>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                    <p className="text-2xl font-bold text-white">Active</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsCards.map((card, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
              
              <div className="relative">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl ${card.iconBg} group-hover:scale-110 transition-transform duration-300`}>
                    <card.icon className={`h-7 w-7 ${card.iconColor}`} />
                  </div>
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                    card.changeType === 'increase' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    <ArrowTrendingUpIcon className={`h-3 w-3 ${card.changeType === 'decrease' ? 'rotate-180' : ''}`} />
                    {card.change}
                  </div>
                </div>
                
                <p className="text-sm font-semibold text-gray-600 mb-2">{card.label}</p>
                <p className="text-4xl font-bold text-gray-900 mb-1">{card.value}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <CheckCircleIcon className="h-3 w-3" />
                  Updated just now
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          {/* Recent Activity - Takes 2 columns */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Recent Activity</h2>
                <p className="text-sm text-gray-500 mt-1">Live detection events from your property</p>
              </div>
              <button 
                onClick={() => navigate('/dashboard/detection-report')}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-all duration-200"
              >
                <EyeIcon className="h-4 w-4" />
                View All
              </button>
            </div>
            
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="group flex items-start gap-4 p-4 hover:bg-gradient-to-r hover:from-gray-50 hover:to-transparent rounded-xl transition-all duration-200 border border-transparent hover:border-gray-200"
                >
                  <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                    activity.priority === 'high' ? 'bg-red-100' :
                    activity.priority === 'medium' ? 'bg-yellow-100' : 'bg-green-100'
                  }`}>
                    <ExclamationTriangleIcon className={`h-6 w-6 ${
                      activity.priority === 'high' ? 'text-red-600' :
                      activity.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
                    }`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-gray-900 mb-1">{activity.event}</p>
                        <p className={`text-sm font-medium ${
                          activity.status.includes('activated') ? 'text-red-600' :
                          activity.status.includes('Monitoring') ? 'text-yellow-600' : 'text-green-600'
                        }`}>
                          {activity.status}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        activity.priority === 'high' ? 'bg-red-100 text-red-700' :
                        activity.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {activity.priority.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {activity.time}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* System Overview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 shadow-lg text-white"
          >
            <h2 className="text-xl font-bold mb-6">System Overview</h2>
            
            <div className="space-y-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-emerald-100">Detection Rate</span>
                  <span className="text-lg font-bold">92%</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2">
                  <div className="bg-white rounded-full h-2" style={{ width: '92%' }}></div>
                </div>
              </div>
              
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-emerald-100">Camera Uptime</span>
                  <span className="text-lg font-bold">98%</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2">
                  <div className="bg-white rounded-full h-2" style={{ width: '98%' }}></div>
                </div>
              </div>
              
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-emerald-100">Response Time</span>
                  <span className="text-lg font-bold">1.2s</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2">
                  <div className="bg-white rounded-full h-2" style={{ width: '85%' }}></div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-white/30">
              <p className="text-sm text-emerald-100 mb-2">Last System Check</p>
              <p className="text-lg font-semibold">2 minutes ago</p>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Quick Actions</h2>
            <p className="text-sm text-gray-500 mt-1">Access key features with one click</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate(action.path)}
                className="group relative overflow-hidden bg-gradient-to-br from-gray-50 to-white p-6 rounded-2xl border-2 border-gray-200 hover:border-transparent hover:shadow-xl transition-all duration-300"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                
                <div className="relative">
                  <div className="flex items-center gap-4 mb-3">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${action.gradient} group-hover:bg-white/20 transition-all duration-300`}>
                      <action.icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 group-hover:text-white transition-colors duration-300 mb-1">
                    {action.label}
                  </h3>
                  <p className="text-sm text-gray-600 group-hover:text-white/90 transition-colors duration-300">
                    {action.description}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </ManagerLayout>
  );
};

export default ManagerDashboard;
