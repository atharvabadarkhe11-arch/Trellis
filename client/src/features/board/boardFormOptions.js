export const themeOptions = [
  {
    label: "Sunburst",
    value: "linear-gradient(135deg, #f7b267 0%, #f4845f 100%)"
  },
  {
    label: "Teal Tide",
    value: "linear-gradient(135deg, #84dcc6 0%, #4f9d9d 100%)"
  },
  {
    label: "Indigo Glow",
    value: "linear-gradient(135deg, #a3bffa 0%, #6b7fd7 100%)"
  },
  {
    label: "Forest Mist",
    value: "linear-gradient(135deg, #a1c181 0%, #4f772d 100%)"
  },
  {
    label: "Coral Dusk",
    value: "linear-gradient(135deg, #f28482 0%, #f6bd60 100%)"
  }
];

export const visibilityOptions = ["Private", "Team", "Workspace"];

export const defaultBoardForm = {
  name: "",
  description: "",
  visibility: "Private",
  theme: themeOptions[0].value
};
