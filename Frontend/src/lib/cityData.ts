export const issueCategories = [
  {
    id: 'pothole',
    name: 'Road damage',
    icon: 'Road',
    emoji: 'RD',
    department: 'Roads and Mobility Department',
    color: 'from-orange-500 to-red-500',
  },
  {
    id: 'garbage',
    name: 'Garbage',
    icon: 'Trash2',
    emoji: 'GB',
    department: 'Solid Waste Management',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'streetlight',
    name: 'Street light failure',
    icon: 'Lightbulb',
    emoji: 'SL',
    department: 'Electrical Maintenance',
    color: 'from-yellow-400 to-amber-500',
  },
  {
    id: 'water_leak',
    name: 'Water leakage',
    icon: 'Droplets',
    emoji: 'WL',
    department: 'Water Supply and Sewerage Board',
    color: 'from-sky-500 to-blue-600',
  },
  {
    id: 'accident',
    name: 'Traffic issue',
    icon: 'Car',
    emoji: 'TR',
    department: 'Traffic Police and Emergency Response',
    color: 'from-rose-500 to-pink-600',
  },
  {
    id: 'fire',
    name: 'Public safety issue',
    icon: 'Flame',
    emoji: 'PS',
    department: 'Fire and Emergency Services',
    color: 'from-red-600 to-orange-600',
  },
  {
    id: 'fallen_tree',
    name: 'Drainage / obstruction',
    icon: 'TreePine',
    emoji: 'OB',
    department: 'Parks and Disaster Response',
    color: 'from-lime-500 to-green-600',
  },
  {
    id: 'other',
    name: 'Others',
    icon: 'MapPin',
    emoji: 'OT',
    department: 'Urban Response Cell',
    color: 'from-slate-500 to-slate-700',
  },
];

export const categoryById = Object.fromEntries(
  issueCategories.map((category) => [category.id, category]),
);

export const statusLabels = {
  open: 'Open',
  'in-progress': 'In Progress',
  closed: 'Resolved',
} as const;

export const severityStyles = {
  low: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20',
  medium: 'bg-amber-500/10 text-amber-700 ring-amber-500/20',
  high: 'bg-orange-500/10 text-orange-700 ring-orange-500/20',
  critical: 'bg-red-500/10 text-red-700 ring-red-500/20',
} as const;
