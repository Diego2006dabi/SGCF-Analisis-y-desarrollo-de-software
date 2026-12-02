"use strict";

const sidebar =
  document.getElementById("sidebar");

const sidebarToggle =
  document.getElementById("sidebarToggle");

const mobileMenuButton =
  document.getElementById("mobileMenuButton");

const sidebarOverlay =
  document.getElementById("sidebarOverlay");

function isMobile() {
  return window.innerWidth <= 900;
}

function toggleDesktopSidebar() {
  if (isMobile()) {
    return;
  }

  document.body.classList.toggle(
    "sidebar-collapsed"
  );

  const isCollapsed =
    document.body.classList.contains(
      "sidebar-collapsed"
    );

  localStorage.setItem(
    "sgcf-sidebar-collapsed",
    String(isCollapsed)
  );
}

function openMobileSidebar() {
  sidebar.classList.add("is-open");
  sidebarOverlay.classList.add(
    "is-visible"
  );

  document.body.style.overflow =
    "hidden";
}

function closeMobileSidebar() {
  sidebar.classList.remove("is-open");
  sidebarOverlay.classList.remove(
    "is-visible"
  );

  document.body.style.overflow = "";
}

function loadSidebarState() {
  const savedState =
    localStorage.getItem(
      "sgcf-sidebar-collapsed"
    );

  if (
    savedState === "true"
    && !isMobile()
  ) {
    document.body.classList.add(
      "sidebar-collapsed"
    );
  }
}

if (sidebarToggle) {
  sidebarToggle.addEventListener(
    "click",
    () => {
      if (isMobile()) {
        closeMobileSidebar();

        return;
      }

      toggleDesktopSidebar();
    }
  );
}

if (mobileMenuButton) {
  mobileMenuButton.addEventListener(
    "click",
    openMobileSidebar
  );
}

if (sidebarOverlay) {
  sidebarOverlay.addEventListener(
    "click",
    closeMobileSidebar
  );
}

window.addEventListener(
  "resize",
  () => {
    if (!isMobile()) {
      closeMobileSidebar();
    }
  }
);

loadSidebarState();