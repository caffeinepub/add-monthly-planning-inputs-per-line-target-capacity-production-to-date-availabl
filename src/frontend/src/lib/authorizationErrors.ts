/**
 * Detects if an error is an authorization/permission error from the backend
 */
export function isAuthorizationError(error: any): boolean {
  if (!error) return false;
  
  const message = error.message || error.toString();
  const lowerMessage = message.toLowerCase();
  
  return (
    lowerMessage.includes('not authorized') ||
    lowerMessage.includes('unauthorized') ||
    lowerMessage.includes('permission denied') ||
    lowerMessage.includes('access denied')
  );
}

/**
 * Returns a user-friendly authorization error message
 */
export function getAuthorizationErrorMessage(): string {
  return 'You do not have permission to perform this action. Please visit the Admin & User Access page to check your access status or contact the administrator.';
}

/**
 * Extracts a user-friendly error message from any error
 */
export function getUserFriendlyErrorMessage(error: any): string {
  if (isAuthorizationError(error)) {
    return getAuthorizationErrorMessage();
  }
  
  return error.message || 'An unexpected error occurred. Please try again.';
}
