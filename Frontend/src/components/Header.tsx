import { NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  LogOut,
  Map,
  Plus,
  Settings,
  User,
  BellCheckIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isAdminUser } from '../lib/auth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '@/lib/utils';

import Drawer from 'antd/es/drawer/Drawer';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import type { Notification } from '../types';
import { notificationAPI } from '../api/notificationAPI';
import { onNotification, offNotification, registerUser } from '../socket';

export const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const canAccessAdmin = isAdminUser(user);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoadingNotifications(true);

      const response = await notificationAPI.getAll();
      setNotifications(response.data.notifications);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoadingNotifications(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !user?._id) return;

    registerUser(user._id);
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!isAuthenticated) return;

    fetchNotifications();
  }, [isAuthenticated, fetchNotifications]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const handler = async () => {
      await fetchNotifications();

      toast.success('You have a new notification');
    };

    onNotification(handler);

    return () => offNotification(handler);
  }, [isAuthenticated, fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleDeleteNotification = async (id: string) => {
    try {
      await notificationAPI.deleteOne(id);

      setNotifications((prev) =>
        prev.filter((notification) => notification._id !== id)
      );

      toast.success('Notification deleted');
    } catch (err) {
      toast.error(
        'Failed to delete notification',
        err instanceof Error ? { description: err.message } : undefined
      );
    }
  };

  const openDrawer = async () => {
    setDrawerOpen(true);

    try {
      await notificationAPI.markAllAsRead();

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          read: true,
        }))
      );
    } catch (err) {
      console.error(err);
    }
  };
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-md px-3 py-1.5 text-sm transition-colors',
      isActive
        ? 'bg-secondary text-secondary-foreground'
        : 'text-muted-foreground hover:text-foreground'
    );

  const initial = user?.name?.charAt(0).toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-sm font-semibold"
        >
          <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
            <Building2 className="size-4" />
          </span>
          CivicSense
        </button>
        {isAuthenticated && (
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/dashboard" className={linkClass}>
              Reports
            </NavLink>
            <NavLink to="/map" className={linkClass}>
              Map
            </NavLink>
            <NavLink to="/create-issue" className={linkClass}>
              New report
            </NavLink>
            {canAccessAdmin && (
              <NavLink to="/admin" className={linkClass}>
                Admin
              </NavLink>
            )}
          </nav>
        )}
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <div className="relative">
                <Button
                  title="Notifications"
                  onClick={openDrawer}
                  size="sm"
                  variant="ghost"
                >
                  <BellCheckIcon />
                </Button>
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white">
                    {unreadCount}
                  </span>
                )}
              </div>
              <Button
                size="sm"
                onClick={() => navigate('/create-issue')}
                className="hidden sm:inline-flex"
              >
                <Plus />
                Report
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                    <Avatar>
                      <AvatarFallback>{initial}</AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="text-sm">{user?.name}</span>
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {user?.email}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                    <User />
                    Reports
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/map')}>
                    <Map />
                    Map
                  </DropdownMenuItem>
                  {canAccessAdmin && (
                    <DropdownMenuItem onClick={() => navigate('/admin')}>
                      <Settings />
                      Admin
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={handleLogout}
                  >
                    <LogOut />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => navigate('/login')}
            >
              Sign in
            </Button>
          )}
        </div>
        <Drawer
          title={
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <BellCheckIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Notifications</h2>
                <p className="text-xs text-muted-foreground">
                  {notifications.length} notification
                  {notifications.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          }
          placement="left"
          width={420}
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
        >
          <div className="space-y-4">
            {loadingNotifications ? (
              <div className="flex h-48 items-center justify-center">
                <p className="text-sm text-muted-foreground">
                  Loading notifications...
                </p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <div className="mb-4 rounded-full bg-muted p-5">
                  <BellCheckIcon className="h-10 w-10 text-muted-foreground" />
                </div>

                <h3 className="text-lg font-semibold">All caught up!</h3>

                <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                  You don't have any notifications right now.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={cn(
                    'group relative overflow-hidden rounded-xl border bg-background p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg',
                    !notification.read &&
                      'border-primary/20 bg-primary/5 ring-1 ring-primary/10'
                  )}
                >
                  {/* Unread accent bar */}
                  {!notification.read && (
                    <div className="absolute left-0 top-0 h-full w-1 bg-primary" />
                  )}

                  {/* Delete button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteNotification(notification._id)}
                    className="absolute right-2 top-2 h-8 w-8 rounded-full opacity-0 transition-all duration-200 group-hover:opacity-100 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30"
                  >
                    <X className="h-4 w-4" />
                  </Button>

                  {/* Header */}
                  <div className="pr-10">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-base font-semibold leading-tight">
                        {notification.title}
                      </h4>

                      {!notification.read && (
                        <span className="rounded-full bg-primary px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
                          New
                        </span>
                      )}
                    </div>

                    {notification.description && (
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {notification.description}
                      </p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="mt-4 flex items-center justify-between border-t pt-3">
                    <span className="text-xs text-muted-foreground">
                      {new Date(notification.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Drawer>{' '}
      </div>
    </header>
  );
};
