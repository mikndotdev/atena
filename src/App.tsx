import { Route, Routes } from "react-router";
import { AuthReady } from "@/components/AuthReady";
import { Layout } from "@/components/Layout";
import { SyncConsentDialog } from "@/components/SyncConsentDialog";
import { useSync } from "@/lib/sync";
import { AddressBook } from "@/pages/AddressBook";
import { AddressBooks } from "@/pages/AddressBooks";
import { Landing } from "@/pages/Landing";
import { Callback } from "@/pages/Callback";
import { Print } from "@/pages/Print";
import { PrintBook } from "@/pages/PrintBook";
import { PrintOne } from "@/pages/PrintOne";
import { PrinterConfig } from "@/pages/PrinterConfig";
import { PrinterConfigs } from "@/pages/PrinterConfigs";
import { Senders } from "@/pages/Senders";

export default function App() {
  const sync = useSync();

  return (
    <AuthReady>
      <Routes>
        <Route path="callback" element={<Callback />} />
        <Route element={<Layout />}>
          <Route index element={<Landing />} />
          <Route path="addresses" element={<AddressBooks />} />
          <Route path="addresses/:bookId" element={<AddressBook />} />
          <Route path="senders" element={<Senders />} />
          <Route path="print" element={<Print />} />
          <Route path="print/editor" element={<PrintOne />} />
          <Route path="print/:bookId/editor" element={<PrintBook />} />
          <Route path="print/config" element={<PrinterConfigs />} />
          <Route path="print/config/:printerId" element={<PrinterConfig />} />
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
