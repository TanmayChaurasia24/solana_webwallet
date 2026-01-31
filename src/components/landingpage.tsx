import EnterSecret from "./EnterSecret";
import { Button } from "./ui/button";

type LandingPageProps = {
  onWalletSelect: () => void;
};

const LandingPage = ({ onWalletSelect }: LandingPageProps) => {
  return (
    <div>
      {localStorage.getItem("wallets") ? (
        <EnterSecret />
      ) : (
        <div>
          <h1>Choose the wallet</h1>

          <div>
            <Button variant="default" onClick={onWalletSelect}>
              Solana
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
