import "@radix-ui/themes/styles.css";
import MainLayout from "./components/layout/MainLayout";
import { Theme } from "@radix-ui/themes";

function App() {
  return (
    <Theme>
      <MainLayout />
    </Theme>
  );
}

export default App;
