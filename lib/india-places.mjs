// Indian states, regions and towns that outdoor job posts commonly name.
export const INDIAN_PLACES=['Andaman','Andhra Pradesh','Arunachal Pradesh','Assam','Bengaluru','Bangalore','Bihar','Chennai','Chhattisgarh','Darjeeling','Dehradun','Delhi','Dharamshala','Goa','Gujarat','Gurugram','Haryana','Himachal Pradesh','Hyderabad','Jammu','Jharkhand','Karnataka','Kashmir','Kerala','Kolkata','Ladakh','Leh','Madhya Pradesh','Maharashtra','Manali','Manipur','Meghalaya','Mizoram','Mumbai','Mysuru','Mysore','Nagaland','Odisha','Pune','Punjab','Rajasthan','Rishikesh','Sahyadri','Sikkim','Tamil Nadu','Telangana','Thane','Tripura','Uttar Pradesh','Uttarakhand','Uttarkashi','West Bengal','Western Ghats'];

/** Finds the first Indian state or city named in a piece of text. */
export function indianPlace(text) {
  for (const place of INDIAN_PLACES) if (new RegExp('\\b'+place.replace(/ /g,'\\s+')+'\\b','i').test(text)) return place;
  return undefined;
}
