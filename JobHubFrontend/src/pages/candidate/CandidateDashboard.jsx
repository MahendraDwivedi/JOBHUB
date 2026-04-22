import { Link } from 'react-router-dom';
import { Briefcase, FileText, User } from 'lucide-react';

export default function CandidateDashboard() {
  const stats = [
    { title: 'Browse Jobs', icon: Briefcase, link: '/jobs', color: 'bg-blue-500' },
    { title: 'My Applications', icon: FileText, link: '/applications', color: 'bg-green-500' },
    { title: 'Update Profile', icon: User, link: '/profile', color: 'bg-purple-500' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Candidate Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Link to={stat.link} key={stat.title} className="card hover:scale-105 transition-transform">
            <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
              <stat.icon className="text-white" size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">{stat.title}</h3>
            <p className="text-gray-600">Click to get started →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}