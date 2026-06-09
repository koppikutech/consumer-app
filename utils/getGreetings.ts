import { getFirstName } from "./getCustomerInfo";

const getGreetings = (firstName?: string) => {
  const hour = new Date().getHours();
  let greeting = "Good Morning";
  let name = firstName || "Kaki Koppiku";

  if (hour >= 12 && hour < 18) greeting = "Good Afternoon";
  else if (hour >= 18) greeting = "Good Evening";

  return getFirstName(name)
    ? `${greeting}, ${getFirstName(name)}!`
    : greeting + "!";
};

export default getGreetings;
