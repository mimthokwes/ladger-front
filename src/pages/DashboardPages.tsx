import { useMeQuery } from "@features/dashboard/hooks/useUser";
import { toast } from "@lib/toast";

export default function DashboardPages() {
  const { data } = useMeQuery();

  const handleClick = () => {
    // console.log(data.user);
    toast.success(`Hello ${data.user.name}`);
  };

  return (
    <div className="h-full w-full p-6">
      <h1>hai from dashboard</h1>
      <button onClick={handleClick}>GetUserInfo</button>
    </div>
  );
}
