import { useAppContext } from "@/context/AppContext";
import { useSocket } from "@/context/SocketContext";
import { SocketEvent } from "@/types/socket";
import { USER_STATUS } from "@/types/user";
import { useEffect, useRef } from "react";
import { toast } from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import logo from "@/assets/logo.svg";

const FormComponent = () => {
  const location = useLocation();
  const { currentUser, setCurrentUser, status, setStatus } = useAppContext();
  const { socket } = useSocket();
  const usernameRef = useRef(null);
  const navigate = useNavigate();

  const createNewRoomId = () => {
    const roomId = String(Math.floor(Math.random() * 900000) + 100000);
    setCurrentUser({ ...currentUser, roomId });
    toast.success("Created a new Room Id");
    usernameRef.current?.focus();
  };

  const handleInputChanges = (e) => {
    const name = e.target.name;
    const value =
      name === "roomId" ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value;
    setCurrentUser({ ...currentUser, [name]: value });
  };

  const validateForm = () => {
    if (currentUser.username.trim().length === 0) {
      toast.error("Enter your username");
      return false;
    } else if (currentUser.roomId.trim().length === 0) {
      toast.error("Enter a room id");
      return false;
    } else if (!/^\d{6}$/.test(currentUser.roomId.trim())) {
      toast.error("Room ID must be exactly 6 digits");
      return false;
    } else if (currentUser.username.trim().length < 3) {
      toast.error("Username must be at least 3 characters long");
      return false;
    }
    return true;
  };

  const joinRoom = (e) => {
    e.preventDefault();
    if (status === USER_STATUS.ATTEMPTING_JOIN) return;
    if (!validateForm()) return;
    toast.loading("Joining room...");
    setStatus(USER_STATUS.ATTEMPTING_JOIN);
    socket.emit(SocketEvent.JOIN_REQUEST, currentUser);
  };

  useEffect(() => {
    if (currentUser.roomId.length > 0) return;
    if (location.state?.roomId) {
      setCurrentUser({ ...currentUser, roomId: location.state.roomId });
      if (currentUser.username.length === 0) {
        toast.success("Enter your username");
      }
    }
  }, [currentUser, location.state?.roomId, setCurrentUser]);

  useEffect(() => {
    if (status === USER_STATUS.DISCONNECTED && !socket.connected) {
      socket.connect();
      return;
    }

    const isRedirect = sessionStorage.getItem("redirect") || false;

    if (status === USER_STATUS.JOINED && !isRedirect) {
      const username = currentUser.username;
      sessionStorage.setItem("redirect", "true");
      navigate(`/editor/${currentUser.roomId}`, {
        state: {
          username,
        },
      });
    } else if (status === USER_STATUS.JOINED && isRedirect) {
      sessionStorage.removeItem("redirect");
      setStatus(USER_STATUS.DISCONNECTED);
      socket.disconnect();
      socket.connect();
    }
  }, [
    currentUser,
    location.state?.redirect,
    navigate,
    setStatus,
    socket,
    status,
  ]);

  return (
    <div className="flex w-full max-w-[500px] flex-col items-center justify-center gap-4 p-4 sm:w-[500px] sm:p-8">
      <img src={logo} alt="Logo" className="w-full" />
      <form onSubmit={joinRoom} className="flex w-full flex-col gap-4">
        <input
          type="text"
          name="roomId"
          placeholder="6-digit Room ID"
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          autoComplete="off"
          className="w-full rounded-md border border-gray-500 bg-darkHover px-3 py-3 focus:outline-none"
          onChange={handleInputChanges}
          value={currentUser.roomId}
        />
        <input
          type="text"
          name="username"
          placeholder="Username"
          className="w-full rounded-md border border-gray-500 bg-darkHover px-3 py-3 focus:outline-none"
          onChange={handleInputChanges}
          value={currentUser.username}
          ref={usernameRef}
        />
        <button
          type="submit"
          className="mt-2 w-full rounded-md bg-primary px-8 py-3 text-lg font-semibold text-black"
        >
          Join
        </button>
      </form>
      <button
        className="cursor-pointer select-none underline"
        onClick={createNewRoomId}
      >
        Generate 6-Digit Room Id
      </button>
    </div>
  );
};

export default FormComponent;