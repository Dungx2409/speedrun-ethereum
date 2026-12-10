import { parseEther } from "viem";
import { artifacts, deployScript } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const { deploy, execute, namedAccounts } = env;
    const { deployer } = namedAccounts;

    const balloons = await deploy("Balloons", {
      account: deployer,
      artifact: artifacts.Balloons,
      args: [],
    });

    const dex = await deploy("DEX", {
      account: deployer,
      artifact: artifacts.DEX,
      args: [balloons.address],
    });

    const frontendAddress = "0xF7DD23218848938cf3D9a66888CC383aaeF5A677";
    if (deployer.toLowerCase() !== frontendAddress.toLowerCase()) {
      await execute(balloons, {
        functionName: "transfer",
        args: [frontendAddress, parseEther("10")],
        account: deployer,
      });
    }

    const initAmount = env.name === "default" || env.name === "localhost" ? parseEther("5") : parseEther("0.005");
    console.log("Approving DEX (" + dex.address + ") to take Balloons from main account...");
    await execute(balloons, { functionName: "approve", args: [dex.address, parseEther("100")], account: deployer });
    console.log("INIT exchange...");
    await execute(dex, { functionName: "init", args: [initAmount], value: initAmount, account: deployer });
  },
  { tags: ["Balloons", "DEX"] },
);
