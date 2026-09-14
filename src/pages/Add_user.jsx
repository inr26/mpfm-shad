import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  SyncIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon
} from "../components/layout/Icons";

const DESIGNATED_ADMIN_EMAILS = [
  'istiaknoor26@gmail.com',
];

const ROLE_LABELS = {
  admin: 'Administrator',
  user: 'Standard User',
  staff: 'Staff / Manager',
};

export default function AdminAddUser() {
  const navigate = useNavigate();

  // Page Editing & Sync States
  const [isEditing, setIsEditing] = useState(false);

  // Access & Loading States
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form States (New User Creation)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('user');

  // User List State
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Feedback States
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // 1. Verify Admin Status on Mount
  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    try {
      setCheckingAuth(true);
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        setIsAdmin(false);
        return;
      }

      const userEmail = user.email ? user.email.toLowerCase().trim() : '';
      const isDesignatedAdmin = DESIGNATED_ADMIN_EMAILS.map(e => e.toLowerCase().trim()).includes(userEmail);

      const userRole = user.user_metadata?.role || user.app_metadata?.role;
      let isRoleAdmin = userRole === 'admin';

      if (!isRoleAdmin && !isDesignatedAdmin) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
          
        if (profile?.role === 'admin') {
          isRoleAdmin = true;
        }
      }

      const adminAccess = isDesignatedAdmin || isRoleAdmin;
      setIsAdmin(adminAccess);

      if (adminAccess) {
        fetchUsers();
      }
    } catch (err) {
      console.error('Error verifying admin permissions:', err);
      setIsAdmin(false);
    } finally {
      setCheckingAuth(false);
    }
  };

  // 2. Fetch User List from Supabase public.profiles
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedUsers = (data || []).map(u => ({
        id: u.id,
        email: u.email || 'N/A',
        role: u.role || 'user',
        status: u.status || 'active',
      }));

      setUsers(formattedUsers);
    } catch (err) {
      console.error('Error fetching user list:', err.message);
      setErrorMsg('Failed to sync users list from database.');
    } finally {
      setLoadingUsers(false);
    }
  };

  // 3. Form Input Validation
  const validateForm = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim() || !emailRegex.test(email)) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }

    if (!password || password.length < 4) {
      setErrorMsg('Password must be at least 4 characters long.');
      return false;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return false;
    }

    return true;
  };

  // 4. Handle User Creation
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            role: role,
            status: 'active',
            created_by_admin: true,
          },
        },
      });

      if (error) throw error;

      setSuccessMsg(`User (${email}) created successfully!`);
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setRole('user');
      
      setTimeout(() => {
        fetchUsers();
      }, 500);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create user. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // 5. Update local state during status edits
  const handleUserChange = (id, field, value) => {
    setUsers(prev =>
      prev.map(u => (u.id === id ? { ...u, [field]: value } : u))
    );
  };

  // 6. Save modified statuses to Supabase
  const handleSaveUsers = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const updates = users.map(u => ({
        id: u.id,
        email: u.email,
        role: u.role,
        status: u.status,
        updated_at: new Date().toISOString(),
      }));

      const { error } = await supabase
        .from('profiles')
        .upsert(updates, { onConflict: 'id' });

      if (error) throw error;

      setSuccessMsg('User status changes saved successfully!');
      setIsEditing(false);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save changes.');
    }
  };

  // 7. Delete User from Database
  const handleDeleteUser = async (id, userEmail) => {
    if (!window.confirm(`Are you sure you want to permanently remove ${userEmail}?`)) return;

    setErrorMsg('');
    setSuccessMsg('');

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setUsers(prev => prev.filter(u => u.id !== id));
      setSuccessMsg(`User (${userEmail}) removed successfully.`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete user.');
    }
  };

  // 8. Toggle Edit / Save
  const handleEditClick = () => {
    if (isEditing) {
      handleSaveUsers();
    } else {
      setIsEditing(true);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground text-sm">Verifying administrator access...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto mt-10 p-6 text-center border border-destructive/20 rounded-lg bg-destructive/5">
        <h2 className="text-lg font-semibold text-destructive mb-2">Access Denied</h2>
        <p className="text-sm text-muted-foreground mb-4">
          You do not have administrator permissions to view or access this page.
        </p>
        <Button onClick={() => navigate('/')} variant="default">
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto my-8 px-4 space-y-8">
      {/* Create User Card Form */}
      <Card className="max-w-xl mx-auto shadow-md border border-border">
        <CardHeader className="border-b border-border bg-muted/30 p-4">
          <CardTitle className="text-xl font-semibold text-foreground">
            Add New System User
          </CardTitle>
        </CardHeader>

        <form onSubmit={handleCreateUser}>
          <CardContent className="space-y-4 pt-6 p-4">
            {errorMsg && (
              <div className="p-3 text-sm rounded bg-destructive/10 border border-destructive/30 text-destructive">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="p-3 text-sm rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                {successMsg}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="user-email" className="text-sm font-medium text-foreground">
                Email Address <span className="text-destructive">*</span>
              </label>
              <input
                id="user-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full rounded-md border border-input bg-background p-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="user-password" className="text-sm font-medium text-foreground">
                Password <span className="text-destructive">*</span>
              </label>
              <input
                id="user-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 4 characters..."
                className="w-full rounded-md border border-input bg-background p-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="user-confirm-password" className="text-sm font-medium text-foreground">
                Confirm Password <span className="text-destructive">*</span>
              </label>
              <input
                id="user-confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password..."
                className="w-full rounded-md border border-input bg-background p-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="user-role" className="text-sm font-medium text-foreground">
                User Role <span className="text-destructive">*</span>
              </label>
              <select
                required
                id="user-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-md border border-input bg-background p-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="0">Select User Role</option>
                <option value="user">Standard User</option>
                <option value="staff">Staff / Manager</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-2 border-t border-border p-4 pt-4 mt-2">
            <Button
              type="button"
              variant="default"
              className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white"
              onClick={() => navigate(-1)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white min-w-[120px]"
            >
              {submitting ? 'Creating...' : 'Create User'}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Full-Width User List Section */}
      <div className="w-full border rounded-lg bg-card text-card-foreground shadow-sm">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="font-semibold text-lg text-foreground">User List</span>
          <div className="flex gap-2">
            <AnimatedIconButton 
              icon={SyncIcon} 
              title="Sync Database"
              animationClass="anim-spin-once"
              className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
              onClick={fetchUsers}
            />
            <AnimatedIconButton 
              icon={isEditing ? SaveIcon : EditIcon} 
              title={isEditing ? "Save User Data" : "Edit User Data"}
              variant="default"
              className={
                isEditing 
                  ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" 
                  : "bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"
              }
              animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
              animationDuration={isEditing ? 300 : 400}
              onClick={handleEditClick}
            />
          </div>
        </div>

        <Table className="w-full">
          <TableHeader className="bg-muted/50">
            <TableRow>
              {/* Action Column displayed ONLY when isEditing is true */}
              {isEditing && (
                <TableHead className="text-center w-[10%]">Action</TableHead>
              )}
              <TableHead className="text-left">User ID (Email)</TableHead>
              <TableHead className="text-center w-[25%]">User Role</TableHead>
              <TableHead className="text-center w-[20%]">Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loadingUsers ? (
              <TableRow>
                <TableCell colSpan={isEditing ? 4 : 3} className="text-center py-6 text-muted-foreground">
                  Loading user list...
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={isEditing ? 4 : 3} className="text-center py-6 text-muted-foreground">
                  No Users Found
                </TableCell>
              </TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u.id} className="hover:bg-muted/20">
                  {/* Action Column with Delete Button visible only during Edit mode */}
                  {isEditing && (
                    <TableCell className="flex text-center justify-center items-center ">
                      <AnimatedIconButton
                        icon={RemoveIcon}
                        title="Delete User"
                        variant="secondary"
                        className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white"
                        size="icon"
                        animationClass="anim-shake"
                        animationDuration={300}
                        onClick={() => handleDeleteUser(u.id, u.email)}
                        aria-label="Delete User"
                      />
                    </TableCell>
                  )}

                  {/* User ID / Email Column */}
                  <TableCell className="font-medium text-left">
                    {u.email}
                  </TableCell>

                  {/* User Role Column - Displayed as static text */}
                  <TableCell className="text-center text-sm font-medium">
                    {ROLE_LABELS[u.role] || u.role}
                  </TableCell>

                  {/* User Status Selection Column */}
                  <TableCell className="text-center">
                    <select
                      value={u.status}
                      disabled={!isEditing}
                      onChange={(e) => handleUserChange(u.id, 'status', e.target.value)}
                      className="px-2 py-1 text-sm border rounded-md bg-background disabled:opacity-80 disabled:bg-muted/30 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}