import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Shield, UserPlus, Trash2, CheckCircle2, AlertCircle, Copy, Key } from 'lucide-react';
import MonthlyPlanningLayout from '@/components/monthly-planning/MonthlyPlanningLayout';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { useActor } from '@/hooks/useActor';
import LoginButton from '@/components/auth/LoginButton';
import { Principal } from '@dfinity/principal';
import { UserRole } from '@/backend';

export default function AdminAccessPage() {
  const { identity, loginStatus } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingRole, setIsCheckingRole] = useState(true);
  const [authorizedUsers, setAuthorizedUsers] = useState<string[]>([]);
  const [newUserPrincipal, setNewUserPrincipal] = useState('');
  const [adminToken, setAdminToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedPrincipal, setCopiedPrincipal] = useState(false);

  const currentPrincipal = identity?.getPrincipal().toString() || '';
  const isAuthenticated = !!identity;

  // Check if current user is admin
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!actor || isFetching || !isAuthenticated) {
        setIsCheckingRole(false);
        return;
      }

      setIsCheckingRole(true);
      try {
        const adminStatus = await actor.isCallerAdmin();
        setIsAdmin(adminStatus);
        
        // If admin, load authorized users
        if (adminStatus) {
          await loadAuthorizedUsers();
        }
      } catch (err) {
        console.error('Failed to check admin status:', err);
      } finally {
        setIsCheckingRole(false);
      }
    };

    checkAdminStatus();
  }, [actor, isFetching, isAuthenticated]);

  const loadAuthorizedUsers = async () => {
    if (!actor) return;

    try {
      // Get all users with 'user' role
      // Note: Backend doesn't expose a direct list, so we'll track them locally
      // For now, we'll show a message that users are managed through the backend
      setAuthorizedUsers([]);
    } catch (err) {
      console.error('Failed to load authorized users:', err);
    }
  };

  const handleClaimAdmin = async () => {
    if (!actor || !adminToken.trim()) {
      setErrorMessage('Please enter the admin token');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Call makeAdminToMe with the token
      await actor.makeAdminToMe(adminToken.trim());
      setIsAdmin(true);
      setSuccessMessage('Admin role claimed successfully!');
      setAdminToken(''); // Clear the token after successful claim
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      const message = err.message || 'Failed to claim admin role';
      if (message.includes('already exists') || message.includes('Admin already assigned')) {
        setErrorMessage('Admin already exists. Only the existing admin can manage users.');
      } else if (message.includes('token') || message.includes('Token')) {
        setErrorMessage('Invalid admin token. Please check the token and try again.');
      } else {
        setErrorMessage(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddUser = async () => {
    if (!actor || !newUserPrincipal.trim()) return;

    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Validate principal format
      const principal = Principal.fromText(newUserPrincipal.trim());
      
      // Add user with 'user' role
      await actor.assignCallerUserRole(principal, UserRole.user);
      
      setAuthorizedUsers([...authorizedUsers, principal.toString()]);
      setNewUserPrincipal('');
      setSuccessMessage('User added successfully!');
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      const message = err.message || 'Failed to add user';
      if (message.includes('Invalid principal')) {
        setErrorMessage('Invalid principal format. Please enter a valid Internet Identity principal.');
      } else if (message.includes('limit reached') || message.includes('maximum')) {
        setErrorMessage('Maximum of 4 authorized users reached. Remove a user before adding another.');
      } else if (message.includes('Not authorized') || message.includes('Unauthorized')) {
        setErrorMessage('You are not authorized to add users. Please contact the admin.');
      } else {
        setErrorMessage(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveUser = async (userPrincipal: string) => {
    if (!actor) return;

    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const principal = Principal.fromText(userPrincipal);
      await actor.assignCallerUserRole(principal, UserRole.guest);
      
      setAuthorizedUsers(authorizedUsers.filter(u => u !== userPrincipal));
      setSuccessMessage('User removed successfully!');
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      const message = err.message || 'Failed to remove user';
      if (message.includes('Not authorized') || message.includes('Unauthorized')) {
        setErrorMessage('You are not authorized to remove users. Please contact the admin.');
      } else {
        setErrorMessage(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyPrincipal = () => {
    if (currentPrincipal) {
      navigator.clipboard.writeText(currentPrincipal);
      setCopiedPrincipal(true);
      setTimeout(() => setCopiedPrincipal(false), 2000);
    }
  };

  if (!isAuthenticated) {
    return (
      <MonthlyPlanningLayout
        title="Admin & User Access"
        description="Manage admin and authorized user access"
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Authentication Required
            </CardTitle>
            <CardDescription>
              Please log in with Internet Identity to manage access
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-4 py-8">
              <p className="text-muted-foreground text-center">
                You need to be logged in to view and manage user access.
              </p>
              <LoginButton />
            </div>
          </CardContent>
        </Card>
      </MonthlyPlanningLayout>
    );
  }

  if (isCheckingRole) {
    return (
      <MonthlyPlanningLayout
        title="Admin & User Access"
        description="Manage admin and authorized user access"
      >
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </MonthlyPlanningLayout>
    );
  }

  return (
    <MonthlyPlanningLayout
      title="Admin & User Access"
      description="Manage admin and authorized user access"
    >
      {successMessage && (
        <Alert className="mb-6 border-chart-2 bg-chart-2/10">
          <CheckCircle2 className="h-4 w-4 text-chart-2" />
          <AlertDescription className="text-chart-2">{successMessage}</AlertDescription>
        </Alert>
      )}

      {errorMessage && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      {/* Current User Info */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Your Principal ID</CardTitle>
          <CardDescription>
            Share this with the admin to get authorized access
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-3 py-2 bg-muted rounded-md text-sm font-mono break-all">
              {currentPrincipal}
            </code>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyPrincipal}
              className="shrink-0"
            >
              {copiedPrincipal ? (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy
                </>
              )}
            </Button>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Status:</span>
            <span className={`text-sm font-medium ${isAdmin ? 'text-chart-2' : 'text-muted-foreground'}`}>
              {isAdmin ? 'Admin' : 'User'}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Claim Admin (if no admin exists) */}
      {!isAdmin && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Claim Admin Role
            </CardTitle>
            <CardDescription>
              If no admin exists yet, you can claim the admin role using the admin token
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-token" className="flex items-center gap-2">
                  <Key className="h-4 w-4" />
                  Admin Token
                </Label>
                <Input
                  id="admin-token"
                  type="password"
                  placeholder="Enter admin token"
                  value={adminToken}
                  onChange={(e) => setAdminToken(e.target.value)}
                  disabled={isLoading}
                />
                <p className="text-sm text-muted-foreground">
                  The admin token is set during canister deployment. Contact your system administrator if you don't have it.
                </p>
              </div>
              <Button
                onClick={handleClaimAdmin}
                disabled={isLoading || !adminToken.trim()}
                className="w-full sm:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Claiming...
                  </>
                ) : (
                  <>
                    <Shield className="mr-2 h-4 w-4" />
                    Claim Admin Role
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Admin Controls */}
      {isAdmin && (
        <>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Add Authorized User
              </CardTitle>
              <CardDescription>
                Add up to 4 users who can access and modify production data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-user-principal">User Principal ID</Label>
                  <Input
                    id="new-user-principal"
                    type="text"
                    placeholder="Enter user's principal ID"
                    value={newUserPrincipal}
                    onChange={(e) => setNewUserPrincipal(e.target.value)}
                    disabled={isLoading || authorizedUsers.length >= 4}
                  />
                  <p className="text-sm text-muted-foreground">
                    Users can find their principal ID by logging in and viewing this page
                  </p>
                </div>
                <Button
                  onClick={handleAddUser}
                  disabled={isLoading || !newUserPrincipal.trim() || authorizedUsers.length >= 4}
                  className="w-full sm:w-auto"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Add User ({authorizedUsers.length}/4)
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {authorizedUsers.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Authorized Users</CardTitle>
                <CardDescription>
                  Users with access to modify production data
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Principal ID</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {authorizedUsers.map((userPrincipal) => (
                      <TableRow key={userPrincipal}>
                        <TableCell className="font-mono text-sm break-all">
                          {userPrincipal}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRemoveUser(userPrincipal)}
                            disabled={isLoading}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Remove
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </MonthlyPlanningLayout>
  );
}
