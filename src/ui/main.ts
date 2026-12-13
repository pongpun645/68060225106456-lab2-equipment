
// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มี business rules ของตัวเอง
// ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับ: event → กฎ → saveItems → render

import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";

import {
  listAvailable,
  borrowItem,
  returnItem,
  removeItem,
  addItem
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement))
  throw new Error('ไม่พบ <ul id="equipment-list">');

if (!(summary instanceof HTMLParagraphElement))
  throw new Error('ไม่พบ <p id="summary">');

if (!(message instanceof HTMLParagraphElement))
  throw new Error('ไม่พบ <p id="message">');

if (!(form instanceof HTMLFormElement))
  throw new Error('ไม่พบ <form id="add-form">');

if (!(input instanceof HTMLInputElement))
  throw new Error('ไม่พบ <input id="new-name">');

// ---------- state ----------
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
const showMessage = (
  text: string,
  kind: "error" | "info" = "error"
): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {

  // ล้างรายการเก่าก่อน
  list.replaceChildren();

  // แสดงจำนวนอุปกรณ์ทั้งหมดและจำนวนที่ว่าง
  summary.textContent =
    `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${listAvailable(current).length}`;

  // วาดรายการอุปกรณ์
  for (const item of current) {
    const li = document.createElement("li");

    // ชื่อและสถานะอุปกรณ์
    const span = document.createElement("span");

    span.textContent =
      `${item.name} · ${
        item.status === "available" ? "ว่าง" : item.borrowedBy
      }`;

    li.append(span);

    // ปุ่มยืม / คืน
    const button = document.createElement("button");

    button.dataset.id = String(item.id);

    if (item.status === "available") {
      button.dataset.action = "borrow";
      button.textContent = "ยืม";
    } else {
      button.dataset.action = "return";
      button.textContent = "คืน";
    }

    li.append(button);

    // ปุ่มลบ
    const deleteButton = document.createElement("button");

    deleteButton.textContent = "ลบ";
    deleteButton.dataset.id = String(item.id);
    deleteButton.dataset.action = "remove";

    li.append(deleteButton);

    // เพิ่ม li ลงใน ul
    list.append(li);
  }
};

// ---------- CP6 ฟอร์มเพิ่มอุปกรณ์ ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    items = addItem(items, input.value);

    saveItems(items);
    render(items);

    // ล้างช่องกรอก
    input.value = "";

    showMessage("", "info");

  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ---------- CP6 ปุ่มยืม คืน และลบ ----------
list.addEventListener("click", (event) => {

  try {
    const button = event.target;

    // ตรวจสอบว่าเป็นปุ่มหรือไม่
    if (!(button instanceof HTMLButtonElement)) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (!Number.isFinite(id)) return;

    // เรียกใช้กฎตามปุ่มที่กด
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);

    } else if (action === "return") {
      items = returnItem(items, id);

    } else if (action === "remove") {
      items = removeItem(items, id);

    } else {
      return;
    }

    // บันทึกและแสดงผลใหม่
    saveItems(items);
    render(items);

    showMessage("", "info");

  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ---------- เริ่มต้นแสดงผล ----------
render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
