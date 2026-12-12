import { Navigate, Route, Routes } from "react-router";
import { AuthReady } from "@/components/AuthReady";
import { Layout } from "@/components/Layout";
import { SyncConsentDialog } from "@/components/SyncConsentDialog";
import { useSync } from "@/lib/sync";
import { AddressBook } from "@/pages/AddressBook";
import { AddressBooks } from "@/pages/AddressBooks";
import { Callback } from "@/pages/Callback";
import { Senders } from "@/pages/Senders";

export default function App() {
  const sync = useSync();

  return (
    <AuthReady>
      <Routes>
        <Route path="callback" element={<Callback />} />
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/addresses" replace />} />
          <Route path="addresses" element={<AddressBooks />} />
          <Route path="addresses/:bookId" element={<AddressBook />} />
          <Route path="senders" element={<Senders />} />
        </Route>
      </Routes>
      <SyncConsentDialog
        open={sync.status === "needsConsent"}
        onAllow={sync.allow}
        onSignOut={sync.signOutKeepingLocalData}
      />
    </AuthReady>
  );
}
