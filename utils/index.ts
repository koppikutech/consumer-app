import getGreetings from "./getGreetings";
import {
  getCustomerInfo,
  getEmail,
  getFirstName,
  getLastName,
  getName,
} from "./getCustomerInfo";
import serviceHoursParsing from "./serviceHoursParsing";
import generateFirebaseItems from "./generateFirebaseItems";
import generateFirebaseItem from "./generateFirebaseItem";
import locationUpdater from "./locationUpdater";

export {
  getGreetings,
  getCustomerInfo,
  getEmail,
  getFirstName,
  getLastName,
  getName,
  serviceHoursParsing,
  generateFirebaseItems,
  generateFirebaseItem,
  locationUpdater,
  generateUUID,
  cleanText,
};

function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const cleanText = (html?: string): string => {
  try {
    if (!html || html === "-") return "";

    return html
      .replace(/<[^>]*>/g, "") // remove HTML tags
      .replace(/&nbsp;/gi, " ") // replace non-breaking spaces
      .replace(/&amp;/gi, "&") // decode common entities
      .replace(/\s+/g, " ") // normalize whitespace
      .trim();
  } catch (error) {
    // fallback to original html
    return html ?? "";
  }
};
