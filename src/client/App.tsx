import { Route, Switch } from "wouter"
import { SECRET_SANTA_PATH, SecretSantaPage } from "../activities/secret-santa/page.tsx"
import { ActivityEditor } from "./admin/ActivityEditor.tsx"
import { ActivityList } from "./admin/ActivityList.tsx"
import { AdminLayout } from "./admin/AdminLayout.tsx"
import { ApiPage } from "./admin/ApiPage.tsx"
import { PresentationList, PresentationPage } from "./admin/Presentations.tsx"
import { SettingsPage } from "./admin/SettingsPage.tsx"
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
                <ActivityList />
              </Route>
              <Route path="/api">
                <ApiPage />
              </Route>
              <Route path="/settings">
                <SettingsPage />
              </Route>
              <Route path="/activities/:id">{({ id }) => <ActivityEditor key={id} id={id} />}</Route>
              <Route path="/presentations">
                <PresentationList />
              </Route>
              <Route path="/presentations/:id">{({ id }) => <PresentationPage key={id} id={id} />}</Route>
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
