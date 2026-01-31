import { useState } from "react";
import "./App.css";
import LandingPage from "./components/landingpage";
import EnterSecret from "./components/EnterSecret";

function App() {
  const [walletSelected, setWalletSelected] = useState<boolean>(false);

  return (
    <div>
      {walletSelected ? (
        <EnterSecret />
      ) : (
        <LandingPage
          onWalletSelect={() => setWalletSelected(!walletSelected)}
        />
      )}
    </div>
  );
}

export default App;
