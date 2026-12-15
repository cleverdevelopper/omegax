import React, { createContext, useCallback, useContext, useState } from 'react';

export interface UserProfile {
  fullName: string;
  email: string;
  gender: string;
  phone: string;
  avatarUri: string | null;
}

interface UserProfileContextValue {
  profile: UserProfile;
  offlineMode: boolean;
  setOfflineMode: (offline: boolean) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  resetProfile: () => void;
}

const DEFAULT_PROFILE: UserProfile = {
  fullName: '',
  email: '',
  gender: '',
  phone: '',
  avatarUri: null,
};

const UserProfileContext = createContext<UserProfileContextValue>({
  profile: DEFAULT_PROFILE,
  offlineMode: false,
  setOfflineMode: () => {},
  updateProfile: () => {},
  resetProfile: () => {},
});

export function UserProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [offlineMode, setOfflineMode] = useState(false);

  const updateProfile = useCallback((partial: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    setOfflineMode(false);
  }, []);

  return (
    <UserProfileContext.Provider
      value={{ profile, offlineMode, setOfflineMode, updateProfile, resetProfile }}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  return useContext(UserProfileContext);
}
