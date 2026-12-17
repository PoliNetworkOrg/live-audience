import { Redirect, Route, Switch } from "wouter"
import { SECRET_SANTA_PATH, SecretSantaPage } from "../activities/secret-santa/page.tsx"
import { ActivityEditor } from "./admin/ActivityEditor.tsx"
import { AdminLayout } from "./admin/AdminLayout.tsx"
import { ApiPage } from "./admin/ApiPage.tsx"
import { ArchivePage, GroupList, GroupPage } from "./admin/Groups.tsx"
import { PreviewPage } from "./admin/PreviewPage.tsx"
import { SettingsPage } from "./admin/SettingsPage.tsx"
import { StagesPage } from "./admin/StagesPage.tsx"
import { AudiencePage } from "./audience/AudiencePage.tsx"
import { LanguageProvider } from "./i18n.tsx"

export function App() {
  return (
    <Switch>
      <Route path="/admin" nest>
        <LanguageProvider>
          <AdminLayout>
            <Switch>
              <Route path="/">
                <GroupList />
              </Route>
              <Route path="/groups/:id">{({ id }) => <GroupPage key={id} id={id} />}</Route>
              <Route path="/activities/:id">{({ id }) => <ActivityEditor key={id} id={id} />}</Route>
              <Route path="/stages">
                <StagesPage />
              </Route>
              <Route path="/archive">
                <ArchivePage />
              </Route>
              <Route path="/api">
                <ApiPage />
              </Route>
              <Route path="/preview">
                <PreviewPage />
              </Route>
              <Route path="/settings">
                <SettingsPage />
              </Route>
              {/* Old links, from when groups were called presentations. */}
              <Route path="/presentations">
                <Redirect to="/" replace />
              </Route>
              <Route path="/presentations/:id">{({ id }) => <Redirect to={`/groups/${id}`} replace />}</Route>
            </Switch>
          </AdminLayout>
        </LanguageProvider>
      </Route>
      <Route path={SECRET_SANTA_PATH}>
        <SecretSantaPage />
      </Route>
      <Route>
        <AudiencePage />
      </Route>
    </Switch>
  )
}
