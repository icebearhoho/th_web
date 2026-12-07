import { useEffect, useState } from 'react';

// Follows the Firebase signed-in user (null when signed out). Firebase is loaded
// on demand, so importing this hook never initializes the SDK by itself.
export function useAuthUser() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};

    Promise.all([import('../lib/firebase.js'), import('firebase/auth')]).then(
      ([{ auth }, { onAuthStateChanged }]) => {
        if (!active) return;
        unsubscribe = onAuthStateChanged(auth, setUser);
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return user;
}
