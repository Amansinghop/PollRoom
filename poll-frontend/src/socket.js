import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

// ⭐ important for Vite
window.global = window;

export const connectSocket = (pollId, onMessage) => {
  const socket = new SockJS("http://localhost:8080/ws");

  const client = new Client({
    webSocketFactory: () => socket,
    reconnectDelay: 5000,
    onConnect: () => {
      console.log("Connected");

      client.subscribe(`/topic/poll/${pollId}`, (msg) => {
        const data = JSON.parse(msg.body);
        onMessage(data);
      });
    }
  });

  client.activate();
  return client;
};
