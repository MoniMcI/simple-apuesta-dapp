// Datos del contrato
const contractAddress = "0xd91147e8d7D4119d170b43C53c720DB2d95BE5aE";
const contractABI = [
	{
		"inputs": [],
		"name": "entrar",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "address",
				"name": "jugador",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "monto",
				"type": "uint256"
			}
		],
		"name": "EntroJugador",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "address",
				"name": "ganador",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "monto",
				"type": "uint256"
			}
		],
		"name": "JuegoFinalizado",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [],
		"name": "JuegoReseteado",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "resetear",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "retirarPorTimeout",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "apuesta",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "ganador",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "inicio",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "jugador1",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "jugador2",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "TIMEOUT",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];

// Variables
let provider;
let signer;
let contract;

// Obtener nombre de la red
function getNetworkName(chainId) {
  const networks = {
    1: "Ethereum Mainnet",
    11155111: "Sepolia Testnet",
    1337: "Localhost",
    31337: "Hardhat Network",
    5777: "Ganache"
  };
  return networks[chainId] || `Red desconocida (${chainId})`;
}

// Verificar si es testnet
function isTestnet(chainId) {
  return chainId === 11155111 || chainId === 1337 || chainId === 31337 || chainId === 5777;

}

// Conectar MetaMask
document.getElementById("connect").onclick = async () => {
  if (typeof window.ethereum === "undefined") {
    alert("MetaMask no detectado. Por favor, instala MetaMask.");
    return;
  }

  try {
    await window.ethereum.request({ method: "eth_requestAccounts" });

  // Forzar Sepolia
  const sepoliaChainId = "0xaa36a7"; // 11155111
  await window.ethereum.request({
    method: "wallet_switchEthereumChain",
    params: [{ chainId: sepoliaChainId }],
  });    

    provider = new ethers.providers.Web3Provider(window.ethereum, "any");
    signer = provider.getSigner();
    contract = new ethers.Contract(contractAddress, contractABI, signer);

    const address = await signer.getAddress();
    document.getElementById("account").innerText = address;

    // Obtener información de la red
    const network = await provider.getNetwork();
    console.log("chainId:", network.chainId);
    const chainId = network.chainId;
    const networkName = getNetworkName(chainId);
    
    document.getElementById("network").innerText = networkName;
    
    // Mostrar información sobre testnet
    const testnetInfo = document.getElementById("testnet-info");
    if (isTestnet(chainId)) {
      testnetInfo.style.display = "block";
    } else {
      testnetInfo.style.display = "none";
    }

    // Advertencia si está en mainnet
    if (chainId === 1) {
      const confirmar = confirm(
        "⚠️ ADVERTENCIA: Estás en Ethereum Mainnet (red principal).\n\n" +
        "Esto usará ETH REAL. ¿Estás seguro de que quieres continuar?\n\n" +
        "Recomendación: Cambia a una red de prueba (Sepolia o Goerli) para probar sin riesgo."
      );
      if (!confirmar) {
        alert("Por favor, cambia a una red de prueba en MetaMask.");
        return;
      }
    }

    await actualizarBalance();
    cargarEstado();
  } catch (err) {
    alert("Error al conectar: " + (err.message || "Error desconocido"));
  }
};

// Actualizar balance
async function actualizarBalance() {
  if (!signer) return;
  
  try {
    const balance = await signer.getBalance();
    const balanceEth = ethers.utils.formatEther(balance);
    document.getElementById("balance").innerText = parseFloat(balanceEth).toFixed(4);
  } catch (err) {
    console.error("Error al obtener balance:", err);
    document.getElementById("balance").innerText = "Error";
  }
}

// Entrar al juego
document.getElementById("entrar").onclick = async () => {
  if (!contract) {
    alert("Por favor, conecta MetaMask primero");
    return;
  }


  // Verificar red
  try {
    const network = await provider.getNetwork();
    if (network.chainId === 1) {
      const confirmar = confirm(
        "⚠️ Estás en Mainnet (ETH real).\n\n" +
        "¿Estás seguro de continuar?"
      );
      if (!confirmar) return;
    }
  } catch (err) {
    console.error("Error al verificar red:", err);
  }

  const eth = document.getElementById("eth").value.trim();
  
  if (!eth || isNaN(eth) || parseFloat(eth) <= 0) {
    alert("Por favor, ingresa un monto válido de ETH");
    return;
  }

  try {
    // Verificar balance antes de intentar la transacción
    const balance = await signer.getBalance();
    const balanceEth = parseFloat(ethers.utils.formatEther(balance));
    const montoEth = parseFloat(eth);
    
    // Estimar el costo del gas (aproximadamente 0.001 ETH para transacciones simples)
    const gasEstimate = 0.001;
    const totalNecesario = montoEth + gasEstimate;
    
    if (balanceEth < totalNecesario) {
      const network = await provider.getNetwork();
      let mensajeFaucet = "";
      
      if (isTestnet(network.chainId)) {
        mensajeFaucet = "\n\n💡 Obtén ETH de prueba gratis:\n" +
          "• Sepolia: https://faucet.quicknode.com/ethereum/sepolia\n" +
          "• Goerli: https://goerlifaucet.com/";
      }
      
      alert(
        `Fondos insuficientes.\n\n` +
        `Balance actual: ${balanceEth.toFixed(4)} ETH\n` +
        `Monto a apostar: ${montoEth} ETH\n` +
        `Gas estimado: ~${gasEstimate} ETH\n` +
        `Total necesario: ~${totalNecesario.toFixed(4)} ETH\n\n` +
        `Por favor, recarga tu cuenta con al menos ${totalNecesario.toFixed(4)} ETH.` +
        mensajeFaucet
      );
      await actualizarBalance();
      return;
    }

    // Verificar que el balance sea suficiente para el monto + gas
    const montoWei = ethers.utils.parseEther(eth);
    const gasPrice = await provider.getGasPrice();
    const gasLimit = 100000; // Límite estimado de gas
    const costoGas = gasPrice.mul(gasLimit);
    const totalWei = montoWei.add(costoGas);
    
    if (balance.lt(totalWei)) {
      const totalNecesarioEth = ethers.utils.formatEther(totalWei);
      alert(
        `Fondos insuficientes.\n\n` +
        `Balance actual: ${balanceEth.toFixed(4)} ETH\n` +
        `Necesitas: ${parseFloat(totalNecesarioEth).toFixed(4)} ETH\n` +
        `(Monto: ${montoEth} ETH + Gas: ~${parseFloat(ethers.utils.formatEther(costoGas)).toFixed(4)} ETH)\n\n` +
        `Por favor, recarga tu cuenta.`
      );
      await actualizarBalance();
      return;
    }

    const signerAddress = await signer.getAddress();
    console.log("Signer address (la que va a firmar):", signerAddress);

    const tx = await contract.entrar({
      value: montoWei,
    });
    await tx.wait();
    cargarEstado();
    await actualizarBalance();
    document.getElementById("eth").value = ""; // Limpiar el input
    alert("¡Transacción exitosa!");
  } catch (err) {
    let mensaje = "Error desconocido";
    
    if (err.message && err.message.includes("insufficient funds")) {
      mensaje = "Fondos insuficientes. Por favor, verifica que tengas suficiente ETH para la apuesta y el gas.";
    } else if (err.data && err.data.message) {
      mensaje = err.data.message;
    } else if (err.message) {
      mensaje = err.message;
    }
    
    alert(`Error: ${mensaje}`);
    await actualizarBalance();
  }
};

// Cancelar por timeout
document.getElementById("cancelar").onclick = async () => {
  if (!contract) {
    alert("Por favor, conecta MetaMask primero");
    return;
  }

  try {
    // Verificar balance para gas
    const balance = await signer.getBalance();
    const gasPrice = await provider.getGasPrice();
    const gasLimit = 100000;
    const costoGas = gasPrice.mul(gasLimit);
    
    if (balance.lt(costoGas)) {
      alert(
        `Fondos insuficientes para pagar el gas.\n\n` +
        `Balance actual: ${parseFloat(ethers.utils.formatEther(balance)).toFixed(4)} ETH\n` +
        `Gas estimado: ~${parseFloat(ethers.utils.formatEther(costoGas)).toFixed(4)} ETH\n\n` +
        `Por favor, recarga tu cuenta.`
      );
      await actualizarBalance();
      return;
    }

    const tx = await contract.retirarPorTimeout();
    await tx.wait();
    cargarEstado();
    await actualizarBalance();
    alert("Transacción de cancelación exitosa");
  } catch (err) {
    let mensaje = "Error desconocido";
    
    if (err.message && err.message.includes("insufficient funds")) {
      mensaje = "Fondos insuficientes para pagar el gas.";
    } else if (err.data && err.data.message) {
      mensaje = err.data.message;
    } else if (err.message) {
      mensaje = err.message;
    }
    
    alert(`Error: ${mensaje}`);
    await actualizarBalance();
  }
};

// Resetear juego
document.getElementById("resetear").onclick = async () => {
  if (!contract) {
    alert("Conectá MetaMask primero");
    return;
  }

  try {
    console.log("CLICK RESETEAR");

    const tx = await contract.resetear(); // 👈 ACÁ SE DISPARA TODO
    console.log("Tx enviada:", tx.hash);

    await tx.wait();
    console.log("Tx confirmada");

    await cargarEstado();
    alert("Juego reseteado correctamente");
  } catch (err) {
    console.error("Error al resetear:", err);
    alert(err.reason || err.message || "Error al resetear");
  }
};


// Leer estado
async function cargarEstado() {
  if (!contract) return;

  const j1 = await contract.jugador1();
  const j2 = await contract.jugador2();
  const ganador = await contract.ganador();
  const apuestaWei = await contract.apuesta();


  document.getElementById("j1").innerText =
    j1 === ethers.constants.AddressZero ? "-" : j1;

  document.getElementById("j2").innerText =
    j2 === ethers.constants.AddressZero ? "-" : j2;
  
  const apuestaEth = ethers.utils.formatEther(apuestaWei);
  document.getElementById("apuesta").innerText =
    parseFloat(apuestaEth).toFixed(4);  

  let estado = "Juego disponible";

  // Estado 1: nadie entró
  if (j1 === ethers.constants.AddressZero) {
    estado = "Juego disponible. Entrá como jugador 1";
    habilitarEntrar(true);
    habilitarReset(false);
  }
  // Estado 2: esperando jugador 2
  else if (
    j1 !== ethers.constants.AddressZero &&
    j2 === ethers.constants.AddressZero
  ) {
    estado = "Esperando jugador 2";
    habilitarEntrar(true);
    habilitarReset(false);
  }
  // Estado 3: juego terminado
  else if (
    j1 !== ethers.constants.AddressZero &&
    j2 !== ethers.constants.AddressZero
  ) {
    estado = "Juego terminado. Resetear para volver a jugar";
    habilitarEntrar(false);
    habilitarReset(true);
  }

  document.getElementById("estado").innerText = estado;
}

// Escuchar cambios de red en MetaMask
if (typeof window.ethereum !== "undefined") {
  window.ethereum.on("chainChanged", (chainId) => {
    // Recargar la página cuando cambie la red
    window.location.reload();
  });

  window.ethereum.on("accountsChanged", async (accounts) => {
    provider = new ethers.providers.Web3Provider(window.ethereum, "any");
    signer = provider.getSigner();
    contract = new ethers.Contract(contractAddress, contractABI, signer);

    const address = await signer.getAddress();
    document.getElementById("account").innerText = address;

    await actualizarBalance();
    cargarEstado();
  });

}

function habilitarEntrar(estado) {
  document.getElementById("entrar").disabled = !estado;
}

function habilitarReset(estado) {
  const btn = document.getElementById("resetear");
  if (btn) btn.disabled = !estado;
}

