export const getAvatarUrl = (profileImage, name = 'U') => {
  if (profileImage && profileImage.startsWith('http')) return profileImage;
  const initials = name ? name.charAt(0).toUpperCase() : 'U';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=gradient&color=fff&bold=true&size=128`;
};

export const formatNumber = (num) => {
  if (!num) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

export const getErrorMessage = (error) => {
  return error?.response?.data?.message || error?.message || 'Something went wrong';
};

export const isValidUrl = (url) => {
  try { new URL(url); return true; } catch { return false; }
};

export const truncate = (str, n) => str?.length > n ? str.substr(0, n - 1) + '...' : str;
