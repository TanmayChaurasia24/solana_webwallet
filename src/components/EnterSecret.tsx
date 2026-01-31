import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import nacl from "tweetnacl";
import { Keypair } from "@solana/web3.js";
import { toast } from "sonner";
import bs58 from "bs58";
import { validateMnemonic, generateMnemonic, mnemonicToSeedSync } from "bip39";
import { derivePath } from "ed25519-hd-key";

interface Wallet {
  publicKey: string;
  privateKey: string;
  mnemonic: string;
  path: string;
}

const EnterSecret = () => {
  const [mnemonicInput, SetmnemonicInput] = useState<string>("");
  const [mnemonicWord, SetmnemonicWord] = useState<string[]>(
    Array(12).fill(""),
  );
  const [wallets, SetWallets] = useState<Wallet[]>([]);

  useEffect(() => {
    const storedwallets = localStorage.getItem("wallets");
    const storedmnemonic = localStorage.getItem("mnemonic");

    if (storedwallets && storedmnemonic) {
      SetWallets(JSON.parse(storedwallets));
      const parsedMnemonic = JSON.parse(storedmnemonic);
      if (Array.isArray(parsedMnemonic)) {
        SetmnemonicWord(parsedMnemonic);
      } else {
        // If it's a string (old format), split it
        SetmnemonicWord(parsedMnemonic.split(" "));
      }
    }
  }, []);

  const handleGenerateWalletfromMnemonic = (
    mnemonic: string,
    pathType: string,
    accountIndex: number,
  ) => {
    const seedbuffer = mnemonicToSeedSync(mnemonic);
    console.log("seedbuffer is: ", seedbuffer);

    const path = `m/44'/${pathType}'/0'/${accountIndex}'`;
    console.log("path is: ", path);

    const { key: derivedSeed } = derivePath(path, seedbuffer.toString("hex"));
    console.log("derivedSeed is: ", derivedSeed);

    const { secretKey } = nacl.sign.keyPair.fromSeed(derivedSeed);
    console.log("secretKey is: ", secretKey);

    const keypair = Keypair.fromSecretKey(secretKey);
    console.log("keypair is: ", keypair);

    const privateKeyEncoded = bs58.encode(secretKey);
    const publicKeyEncoded = keypair.publicKey.toBase58();
    console.log("privateKeyEncoded is: ", privateKeyEncoded);
    console.log("publicKeyEncoded is: ", publicKeyEncoded);

    return {
      publicKey: publicKeyEncoded,
      privateKey: privateKeyEncoded,
      mnemonic: mnemonic,
      path: path,
    };
  };
  const handleGenerateWallet = () => {
    let mnemonic = mnemonicInput.trim();
    console.log(mnemonic);
    if (mnemonic) {
      if (!validateMnemonic(mnemonic)) {
        toast.error("Invalid recovery phrase, Please try again later");
        return;
      }
    } else {
      mnemonic = generateMnemonic();
    }
    const words = mnemonic.split(" ");
    console.log("words are: ", words);
    SetmnemonicWord(words);

    const wallet = handleGenerateWalletfromMnemonic(
      mnemonic,
      "501",
      wallets.length,
    );

    if (wallet) {
      const updatedwallets = [...wallets, wallet];
      SetWallets(updatedwallets);
      localStorage.setItem("wallets", JSON.stringify(updatedwallets));
      localStorage.setItem("mnemonic", JSON.stringify(words));
      localStorage.setItem("path", JSON.stringify(wallet.path));
      toast.success("Wallet generated successfully");
    }
  };

  const handleAddWallet = () => {
    if (!mnemonicWord) {
      toast.error("Please enter a valid recovery phrase");
      return;
    }

    const wallet = handleGenerateWalletfromMnemonic(
      mnemonicWord.join(" "),
      "501",
      wallets.length,
    );

    if (wallet) {
      const updatedwallets = [...wallets, wallet];
      SetWallets(updatedwallets);
      localStorage.setItem("wallets", JSON.stringify(updatedwallets));
      localStorage.setItem("mnemonic", JSON.stringify(mnemonicWord));
      localStorage.setItem("path", JSON.stringify(wallet.path));
      toast.success("Wallet generated successfully");
    }
  };

  const handleClearWallets = () => {
    localStorage.removeItem("wallets");
    localStorage.removeItem("mnemonic");
    localStorage.removeItem("path");
    SetWallets([]);
    SetmnemonicWord(Array(12).fill(""));
    toast.success("Wallets cleared successfully");
  };

  return (
    <div>
      <div>
        <h1>Enter your secret key</h1>
      </div>
      <div className="flex justify-center items-center space-x-1.5">
        <Input
          type="password"
          placeholder="Enter your secret key"
          onChange={(e) => SetmnemonicInput(e.target.value)}
          value={mnemonicInput}
        />
        <Button variant="default" onClick={() => handleGenerateWallet()}>
          {mnemonicInput ? "Add" : "Generate"} Wallet
        </Button>
      </div>

      {/* mnemonic display */}
      {mnemonicWord && wallets.length > 0 && (
        <div>
          <h1>Your secret phrase</h1>
          <div>
            {mnemonicWord.map((word, index) => (
              <div key={index}>{word}</div>
            ))}
          </div>
        </div>
      )}

      {wallets.length > 0 && (
        <div>
          <h1>Your wallets</h1>
          <div>
            <Button onClick={() => handleAddWallet()} variant="default">
              Add wallet
            </Button>
            <Button onClick={() => handleClearWallets()} variant="default">
              Clear wallets
            </Button>
          </div>
          {wallets.map((wallet, index) => (
            <div key={index} className="bg-gray-400 m-4">
              <div className="text-xl font-bold">wallet {index + 1}</div>
              {wallet.publicKey} <br /> {wallet.privateKey}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EnterSecret;
