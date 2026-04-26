import { Route, Switch } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { Layout } from "./components/layout";
import Dashboard from "./pages/dashboard";
import Chat from "./pages/chat";
import Roadmap from "./pages/roadmap";
import Decisions from "./pages/decisions";
import Metrics from "./pages/metrics";
import Weekly from "./pages/weekly";
import Setup from "./pages/setup";

function App() {
  return (
    <Provider>
      <Layout>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/chat" component={Chat} />
          <Route path="/roadmap" component={Roadmap} />
          <Route path="/decisions" component={Decisions} />
          <Route path="/metrics" component={Metrics} />
          <Route path="/weekly" component={Weekly} />
          <Route path="/setup" component={Setup} />
        </Switch>
      </Layout>
      {import.meta.env.DEV && <AgentFeedback />}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
