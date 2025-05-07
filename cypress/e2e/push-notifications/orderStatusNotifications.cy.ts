export const DEFAULT_PUSH_NOTIFICATIONS_TEXT = {
  order_picked_up: {
    title: "Order Pickup Confirmation: It's Yours to Enjoy!",
    body: "Good news! Your order has been successfully picked up. Enjoy your purchase!",
  },
  order_ready: {
    title: "Order Ready: Time to Enjoy!",
    body: "Good news! Your order is now ready. 🎉 Enjoy your purchase!",
  },
  order_in_progress: {
    title: "Order Update: Your Order Is Underway! 🚀",
    body: "Exciting news! Your order is being processed. 🚀 We're working hard to prepare it for you!",
  },
  order_placed: {
    title: "Order Confirmed: We Got It!",
    body: "Good news! Your order's in. 🛍️ Thanks for choosing us. We'll keep you posted on its status!",
  },
  order_collected_delivery: {
    title: "Delivery Confirmation: Your Order Has Arrived!",
    body: "Good news! Your order has been successfully delivered. Enjoy your purchase!",
  },
};
const sampleBodyText =
  "You have received a notification. Please check your app for more details.";
describe("Order status push notification", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  it("send push notification to all customers", () => {
    // visit the send notification page
    cy.visit("/dashboard/push-notifications");
    // click on the Order status notifications Accordion
    cy.dataCy("order_status_notifications").should("be.visible").click();
    //add all the push notification
    Object.entries(DEFAULT_PUSH_NOTIFICATIONS_TEXT).forEach(([key, value]) => {
      cy.dataCy(`input_${key}_title`)
        .should("be.visible")
        .clear()
        .type(value.title);
      cy.get(`[data-cy="${key}_body"]`).then(($body) => {
        const text = $body.text();
        if (text === value.body) {
          cy.dataCy(`${key}_body`)
            .should("be.visible")
            .clear()
            .type(sampleBodyText);
        } else {
          cy.dataCy(`${key}_body`)
            .should("be.visible")
            .clear()
            .type(value.body);
        }
      });
    });

    // send the push notification
    cy.dataCy("create_order_notification_submit").should("be.visible").click();
    // check if it was sent successfully
    cy.dataCy("success_toast").should("be.visible");
  });
});

export {};
