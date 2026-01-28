// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ApuestaSimple {
    address public jugador1;
    address public jugador2;
    uint public apuesta;
    address public ganador;
    uint public inicio;

    uint public constant TIMEOUT = 5 minutes;

    event EntroJugador(address jugador, uint monto);
    event JuegoFinalizado(address ganador, uint monto);
    event JuegoReseteado();

    function entrar() public payable {
        if (jugador1 == address(0)) {
            require(msg.value > 0, "Debes enviar ETH");
            jugador1 = msg.sender;
            apuesta = msg.value;
            inicio = block.timestamp;

            emit EntroJugador(msg.sender, msg.value);
        } 
        else if (jugador2 == address(0)) {
            require(msg.sender != jugador1, "Ya estas en el juego");
            require(msg.value == apuesta, "Debes igualar la apuesta");

            jugador2 = msg.sender;
            ganador = jugador2;

            emit EntroJugador(msg.sender, msg.value);

            uint monto = address(this).balance;
            (bool ok, ) = payable(ganador).call{value: monto}("");
            require(ok, "Fallo el pago");

            emit JuegoFinalizado(ganador, monto);
        } 
        else {
            revert("El juego ya termino");
        }
    }

    function retirarPorTimeout() public {
        require(jugador2 == address(0), "El juego ya tiene dos jugadores");
        require(jugador1 == msg.sender, "No sos el jugador");
        require(block.timestamp >= inicio + TIMEOUT, "Aun no paso el tiempo");

        uint monto = address(this).balance;

        jugador1 = address(0);
        apuesta = 0;
        inicio = 0;

        (bool ok, ) = payable(msg.sender).call{value: monto}("");
        require(ok, "Fallo el retiro");
    }

    function resetear() public {
        require(ganador != address(0), "El juego no termino");

        jugador1 = address(0);
        jugador2 = address(0);
        apuesta = 0;
        ganador = address(0);
        inicio = 0;

        emit JuegoReseteado();
    }
}