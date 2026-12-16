import type { IconName, Status } from './types';

export const statusIcons: Record<Status, IconName> = {
  neutral: 'info',
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'error',
};
