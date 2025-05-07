const advancePushNotificationsInitialState = {
  notification_abandoned_cart: {
    title: "Your Cart Misses You!",
    body: "Remember items in your cart? Don't miss out! Checkout now to claim them.",
  },
  notification_lapsed_purchasers: {
    title: "Special Deal, Just for You",
    body: "Missed you! 🛍️ How about a little treat to kickstart your shopping mojo?",
  },
  notification_signup_no_order: {
    title: "Exclusive Offer! Don't Miss Out!",
    body: "We've got amazing offers waiting just for you. Sign in now and buy your favorites.",
  },
};

describe("Advance push notifications", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("Customize advance push notification", () => {
    it("customize advance push notification", () => {
      // visit the send notification page
      cy.visit("/dashboard/push-notifications");

      // click on the advance push notifications Accordion
      cy.dataCy("advanced_push_notifications").should("be.visible").click();

      Object.entries(advancePushNotificationsInitialState).forEach(
        ([key, value]) => {
          // Get the value of the data-selected attribute
          cy.dataCy(`${key}_active`).click();
          cy.dataCy(`input_${key}_title`)
            .should("be.visible")
            .clear()
            .type(value.title);
          cy.dataCy(`${key}_body`)
            .should("be.visible")
            .clear()
            .type(value.body);
        },
      );

      // save advance notifications
      cy.dataCy("save_advanced_push_notifications")
        .should("be.visible")
        .click();
      // check if it was sent successfully
      cy.dataCy("success_toast").should("be.visible");
    });
  });
});

export {};
