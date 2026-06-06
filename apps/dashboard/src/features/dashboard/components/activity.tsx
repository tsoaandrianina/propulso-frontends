// ActivityItem.tsx
import React from 'react';
import {
  FaHandshake,
  FaFire,
  FaBookmark,
  FaCube,
  FaEnvelope,
} from 'react-icons/fa';
import type { Activity } from '../data/programs-activity';

interface ActivityItemProps {
  activity: Activity;
  onAction?: (activityId: string, actionType: string) => void;
}

const ACTIVITY_ICONS = {
  contract: FaHandshake,
  lead: FaFire,
  reservation: FaBookmark,
  model: FaCube,
  campaign: FaEnvelope,
};

const THEME_STYLES = {
  green: {
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    iconBg: 'bg-green-500',
    textColor: 'text-green-300',
    buttonBg: 'bg-green-500 hover:bg-green-600',
  },
  red: {
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    iconBg: 'bg-red-500',
    textColor: 'text-red-300',
    buttonBg: 'bg-red-500 hover:bg-red-600',
  },
  orange: {
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
    iconBg: 'bg-orange-500',
    textColor: 'text-orange-300',
    buttonBg: 'bg-orange-500 hover:bg-orange-600',
  },
  purple: {
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
    iconBg: 'bg-purple-500',
    textColor: 'text-purple-300',
    buttonBg: 'bg-purple-500 hover:bg-purple-600',
  },
  cyan: {
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20',
    iconBg: 'bg-cyan-500',
    textColor: 'text-cyan-300',
    buttonBg: 'bg-cyan-500 hover:bg-cyan-600',
  },
};

export const ActivityItem: React.FC<ActivityItemProps> = ({
  activity,
  onAction,
}) => {
  const Icon = ACTIVITY_ICONS[activity.type];
  const theme = THEME_STYLES[activity.themeColor];

  return (
    <div
      className={`flex items-start space-x-3 p-3 ${theme.bg} border ${theme.border} rounded-lg`}
    >
      <div className={`${theme.iconBg} p-2 rounded-full shadow-lg`}>
        <Icon className="text-white text-sm" />
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className={`font-medium text-sm ${theme.textColor}`}>
            {activity.title}
          </span>
          <span className="text-xs text-dark-text-secondary">
            {activity.timeAgo}
          </span>
        </div>

        <div className="text-xs text-dark-text-secondary mb-2">
          {activity.description}
        </div>

        {activity.additionalInfo && (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-xs text-dark-text-secondary">
                {activity.additionalInfo}
              </span>
              {activity.clientAvatar && (
                <img
                  src={activity.clientAvatar}
                  className="w-4 h-4 rounded-full"
                  alt={activity.clientName}
                />
              )}
            </div>
            {activity.actionLabel && (
              <button
                onClick={() => onAction?.(activity.id, activity.type)}
                className={`${theme.buttonBg} text-white px-2 py-1 rounded text-xs transition-all`}
              >
                {activity.actionLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
