function normalizeDueLabel(dueLabel) {
  const value = String(dueLabel || "").toLowerCase();

  if (value.includes("today")) {
    return "today";
  }

  if (value.includes("tomorrow")) {
    return "tomorrow";
  }

  if (value.includes("friday")) {
    return "friday";
  }

  if (value.includes("next week")) {
    return "nextweek";
  }

  if (value.includes("completed")) {
    return "completed";
  }

  return "default";
}

const defaultOptionStyle = {
  backgroundColor: "#1b2b2e",
  color: "#f8f5ef"
};

function createSelectStyleFromOptionStyle(optionStyle) {
  const resolvedStyle = optionStyle || defaultOptionStyle;
  const toneColor = resolvedStyle.color || defaultOptionStyle.color;

  return {
    borderColor: toneColor,
    color: toneColor,
    boxShadow: `inset 0 0 0 1px ${toneColor}`
  };
}

export function getDefaultOptionStyle() {
  return defaultOptionStyle;
}

export function getDueToneClassName(dueLabel) {
  return `due-tone--${normalizeDueLabel(dueLabel)}`;
}

export function getDueOptionStyle(dueLabel) {
  const tone = normalizeDueLabel(dueLabel);

  const palette = {
    today: {
      backgroundColor: "#4a1f1f",
      color: "#ffd6d6"
    },
    tomorrow: {
      backgroundColor: "#4b3117",
      color: "#ffe0b3"
    },
    friday: {
      backgroundColor: "#1f3248",
      color: "#d6e7ff"
    },
    nextweek: {
      backgroundColor: "#193b35",
      color: "#d5fff2"
    },
    completed: {
      backgroundColor: "#173a2c",
      color: "#c9ffe5"
    },
    default: {
      backgroundColor: "#1b2b2e",
      color: "#f8f5ef"
    }
  };

  return palette[tone];
}

function normalizePriority(priority) {
  const value = String(priority || "").toLowerCase();

  if (value.includes("high")) {
    return "high";
  }

  if (value.includes("medium")) {
    return "medium";
  }

  if (value.includes("low")) {
    return "low";
  }

  return "default";
}

export function getPriorityToneClassName(priority) {
  return `priority-tone--${normalizePriority(priority)}`;
}

export function getPriorityOptionStyle(priority) {
  const tone = normalizePriority(priority);

  const palette = {
    high: {
      backgroundColor: "#4a1f1f",
      color: "#ffd6d6"
    },
    medium: {
      backgroundColor: "#4b3117",
      color: "#ffe0b3"
    },
    low: {
      backgroundColor: "#193b35",
      color: "#d5fff2"
    },
    default: {
      backgroundColor: "#1b2b2e",
      color: "#f8f5ef"
    }
  };

  return palette[tone];
}

function getToneFromHash(value, tones) {
  const normalizedValue = String(value || "").trim().toLowerCase();

  if (!normalizedValue) {
    return "default";
  }

  const hash = normalizedValue.split("").reduce((total, character) => total + character.charCodeAt(0), 0);

  return tones[hash % tones.length];
}

function normalizeAssignee(assignee) {
  return getToneFromHash(assignee, ["teal", "blue", "violet", "amber", "rose", "lime"]);
}

export function getAssigneeToneClassName(assignee) {
  return `value-tone--${normalizeAssignee(assignee)}`;
}

function getValueToneOptionStyle(tone) {
  const palette = {
    rose: {
      backgroundColor: "#4a1f1f",
      color: "#ffd6d6"
    },
    amber: {
      backgroundColor: "#4b3117",
      color: "#ffe0b3"
    },
    blue: {
      backgroundColor: "#1f3248",
      color: "#d6e7ff"
    },
    teal: {
      backgroundColor: "#193b35",
      color: "#d5fff2"
    },
    violet: {
      backgroundColor: "#2e2147",
      color: "#ebdcff"
    },
    lime: {
      backgroundColor: "#223818",
      color: "#e5ffd1"
    },
    default: {
      backgroundColor: "#1b2b2e",
      color: "#f8f5ef"
    }
  };

  return palette[tone] || palette.default;
}

export function getAssigneeOptionStyle(assignee) {
  return getValueToneOptionStyle(normalizeAssignee(assignee));
}

function normalizeLabel(label) {
  const value = String(label || "").trim().toLowerCase();

  if (!value) {
    return "default";
  }

  if (value.includes("bug") || value.includes("fix") || value.includes("blocker")) {
    return "rose";
  }

  if (value.includes("design") || value.includes("ui") || value.includes("ux")) {
    return "violet";
  }

  if (value.includes("feature") || value.includes("build") || value.includes("ship")) {
    return "teal";
  }

  if (value.includes("review") || value.includes("qa") || value.includes("test")) {
    return "amber";
  }

  if (value.includes("docs") || value.includes("research") || value.includes("plan")) {
    return "blue";
  }

  return getToneFromHash(value, ["blue", "teal", "violet", "amber", "rose", "lime"]);
}

export function getLabelToneClassName(label) {
  return `value-tone--${normalizeLabel(label)}`;
}

export function getLabelOptionStyle(label) {
  return getValueToneOptionStyle(normalizeLabel(label));
}

function getSortTone(sortBy) {
  const palette = {
    "priority-desc": "amber",
    "due-soon": "teal",
    "title-asc": "blue",
    "title-desc": "violet"
  };

  return palette[sortBy] || "default";
}

export function getSortOptionStyle(sortBy) {
  const tone = getSortTone(sortBy);

  return tone === "default" ? getDefaultOptionStyle() : getValueToneOptionStyle(tone);
}

export function getSortSelectStyle(sortBy) {
  return createSelectStyleFromOptionStyle(getSortOptionStyle(sortBy));
}

function getVisibilityTone(visibility) {
  const palette = {
    Private: "rose",
    Team: "teal",
    Workspace: "blue"
  };

  return palette[visibility] || "default";
}

export function getVisibilityOptionStyle(visibility) {
  const tone = getVisibilityTone(visibility);

  return tone === "default" ? getDefaultOptionStyle() : getValueToneOptionStyle(tone);
}

export function getVisibilitySelectStyle(visibility) {
  return createSelectStyleFromOptionStyle(getVisibilityOptionStyle(visibility));
}

function getStarStatusTone(starStatus) {
  const palette = {
    starred: "amber",
    unstarred: "blue"
  };

  return palette[starStatus] || "default";
}

export function getStarStatusOptionStyle(starStatus) {
  const tone = getStarStatusTone(starStatus);

  return tone === "default" ? getDefaultOptionStyle() : getValueToneOptionStyle(tone);
}

export function getStarStatusSelectStyle(starStatus) {
  return createSelectStyleFromOptionStyle(getStarStatusOptionStyle(starStatus));
}

function getThemeTone(theme) {
  const palette = {
    "linear-gradient(135deg, #f7b267 0%, #f4845f 100%)": "amber",
    "linear-gradient(135deg, #84dcc6 0%, #4f9d9d 100%)": "teal",
    "linear-gradient(135deg, #a3bffa 0%, #6b7fd7 100%)": "violet",
    "linear-gradient(135deg, #a1c181 0%, #4f772d 100%)": "lime",
    "linear-gradient(135deg, #f28482 0%, #f6bd60 100%)": "rose"
  };

  return palette[theme] || "default";
}

export function getThemeOptionStyle(theme) {
  const tone = getThemeTone(theme);

  return tone === "default" ? getDefaultOptionStyle() : getValueToneOptionStyle(tone);
}

export function getThemeSelectStyle(theme) {
  return createSelectStyleFromOptionStyle(getThemeOptionStyle(theme));
}
