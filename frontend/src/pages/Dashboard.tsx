import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
	CameraIcon, 
	ShieldCheckIcon, 
	BellIcon, 
	ChartBarIcon,
	ArrowRightOnRectangleIcon,
	ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import UserSidebar from '../components/UserSidebar';
import { apiFetch } from '../utils/api';

interface Detection {
	_id: string;
	label: string;
	probability: number;
	source: string;
	detectedAt: string;
	createdAt: string;
}

const Dashboard: React.FC = () => {
	const { user, logout } = useAuth();
	const navigate = useNavigate();
	const [detections, setDetections] = useState<Detection[]>([]);
	const [todayCount, setTodayCount] = useState(0);
	const [alertCount, setAlertCount] = useState(0);

	useEffect(() => {
		const fetchDetections = async () => {
			try {
				const res = await apiFetch<{ success: boolean; data: Detection[] }>('/api/detections?limit=5');
				const data: Detection[] = Array.isArray(res.data?.data) ? res.data.data : [];
				setDetections(data);

				const today = new Date().toDateString();
				const todayDetections = data.filter(d => new Date(d.detectedAt || d.createdAt).toDateString() === today);
				setTodayCount(todayDetections.length);
				setAlertCount(data.filter(d => d.probability >= 0.7).length);
			} catch {
				// silently fail
			}
		};
		fetchDetections();
		const interval = setInterval(fetchDetections, 15000);
		return () => clearInterval(interval);
	}, []);

	const handleLogout = () => {
		logout();
		navigate('/');
	};

	const stats = [
		{
			label: 'Animals Detected Today',
			value: String(todayCount),
			icon: CameraIcon,
			color: 'text-emerald-600 bg-emerald-100'
		},
		{
			label: 'System Status',
			value: 'Active',
			icon: ShieldCheckIcon,
			color: 'text-green-600 bg-green-100'
		},
		{
			label: 'Alerts Sent',
			value: String(alertCount),
			icon: BellIcon,
			color: 'text-blue-600 bg-blue-100'
		},
		{
			label: 'Deterrent Success Rate',
			value: '92%',
			icon: ChartBarIcon,
			color: 'text-purple-600 bg-purple-100'
		}
	];

	return (
		<div className="flex min-h-screen bg-gray-50">
			<UserSidebar />
			
			<div className="flex-1 flex flex-col">
				{/* Header */}
				<header className="bg-white shadow-sm border-b border-gray-200">
					<div className="px-6 py-4">
						<div className="flex items-center justify-between">
							<div>
								<h1 className="text-2xl font-semibold text-gray-900">Manager Dashboard</h1>
								<p className="text-sm text-gray-500">Welcome back, {user?.name}</p>
							</div>
							<div className="flex items-center space-x-4">
								<button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
									<BellIcon className="h-6 w-6" />
								</button>
								<button 
									onClick={handleLogout}
									className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
								>
									<ArrowRightOnRectangleIcon className="h-5 w-5" />
									<span>Logout</span>
								</button>
								{user?.avatar && (
									<img src={user.avatar} alt={user.name} className="h-8 w-8 rounded-full" />
								)}
							</div>
						</div>
					</div>
				</header>

				{/* Main Content */}
				<main className="flex-1 p-6">
					{/* Stats Grid */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.6 }}
						className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
					>
						{stats.map((stat, index) => (
							<motion.div
								key={index}
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.6, delay: index * 0.1 }}
								className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
							>
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
										<p className="text-2xl font-bold text-gray-900">{stat.value}</p>
									</div>
									<div className={`p-3 rounded-xl ${stat.color}`}>
										<stat.icon className="h-6 w-6" />
									</div>
								</div>
							</motion.div>
						))}
					</motion.div>

					<div className="grid lg:grid-cols-2 gap-8">
						{/* System Status */}
						<motion.div
							initial={{ opacity: 0, x: -20 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.6, delay: 0.2 }}
							className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
						>
							<div className="flex items-center justify-between mb-6">
								<h2 className="text-xl font-semibold text-gray-900">System Status</h2>
								<span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">● All Systems Online</span>
							</div>
							<div className="space-y-3">
								{[
									{ label: 'Camera Network', status: 'Online', color: 'bg-green-500' },
									{ label: 'AI Detection', status: 'Active', color: 'bg-green-500' },
									{ label: 'Detection System', status: 'Ready', color: 'bg-green-500' },
									{ label: 'Alert System', status: 'Operational', color: 'bg-green-500' },
								].map((item, i) => (
									<div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
										<div className="flex items-center gap-3">
											<div className={`w-2.5 h-2.5 rounded-full ${item.color}`}></div>
											<span className="text-sm font-medium text-gray-700">{item.label}</span>
										</div>
										<span className="text-sm font-semibold text-green-600">{item.status}</span>
									</div>
								))}
							</div>
						</motion.div>

						{/* Recent Activity - fetched from API */}
						<motion.div
							initial={{ opacity: 0, x: 20 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.6, delay: 0.4 }}
							className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
						>
							<div className="mb-6">
								<h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
							</div>
							<div className="space-y-3 max-h-72 overflow-auto pr-1">
								{detections.length === 0 && (
									<div className="text-sm text-gray-500 text-center py-8">No detections yet</div>
								)}
								{detections.map((d, index) => (
									<div key={d._id ?? index} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors">
										<div className={`flex-shrink-0 w-2.5 h-2.5 rounded-full mt-1.5 ${d.probability >= 0.7 ? 'bg-red-500' : 'bg-yellow-400'}`}></div>
										<div className="flex-1 min-w-0">
											<p className="text-sm font-medium text-gray-900 capitalize">{d.label}</p>
											<p className="text-xs text-gray-500">
												{new Date(d.detectedAt || d.createdAt).toLocaleTimeString()} • {(d.probability * 100).toFixed(1)}% • {d.source}
											</p>
										</div>
										<span className={`text-xs px-2 py-0.5 rounded-full font-medium ${d.probability >= 0.7 ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
											{d.probability >= 0.7 ? 'Alert' : 'Info'}
										</span>
									</div>
								))}
							</div>
						</motion.div>
					</div>

					{/* Quick Actions */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.6, delay: 0.6 }}
						className="mt-8 bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
					>
						<h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
							<button
								className="flex items-center space-x-3 p-4 bg-emerald-50 text-emerald-700 rounded-xl hover:bg-emerald-100 transition-colors"
								onClick={() => navigate('/dashboard/cameras')}
							>
								<CameraIcon className="h-6 w-6" />
								<span className="font-medium">Camera Feeds</span>
							</button>
							<button
								className="flex items-center space-x-3 p-4 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors"
								onClick={() => navigate('/dashboard/notifications')}
							>
								<BellIcon className="h-6 w-6" />
								<span className="font-medium">Notifications</span>
							</button>
							<button
								className="flex items-center space-x-3 p-4 bg-orange-50 text-orange-700 rounded-xl hover:bg-orange-100 transition-colors"
								onClick={() => navigate('/dashboard/detection-report')}
							>
								<ExclamationTriangleIcon className="h-6 w-6" />
								<span className="font-medium">Detection Reports</span>
							</button>
						</div>
					</motion.div>
				</main>
			</div>
		</div>
	);
};

export default Dashboard;
