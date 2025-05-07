describe("Push notification", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  it("send push notification to all customers", () => {
    // visit the send notification page
    cy.visit("/dashboard/push-notifications");
    // click on the create notification button
    cy.dataCy("create_push_notification").should("be.visible").click();
    // open date piker and select next month date
    cy.get("#datePicker").click();
    cy.get(".react-datepicker__navigation--next").click();
    cy.get(".react-datepicker__day--014").click();
    cy.get(".react-datepicker__time-list-item").first().click();
    // click on the notification template to open the modal
    cy.dataCy("choose_notification_template").should("be.visible").click();
    // click on the notification template radio button
    cy.dataCy("exclusive_discounts").should("be.visible").click();
    // click save to populate the title and body
    cy.dataCy("notification_template_submit").should("be.visible").click();
    // send the push notification
    cy.dataCy("create_notification_submit").should("be.visible").click();
    // check if it was sent successfully
    cy.dataCy("success_toast").should("be.visible");
    //open notification history
    cy.visit("/dashboard/push-notifications/logs");
    cy.dataCy("cancel_push_notification").should("be.visible").first().click();
    cy.dataCy("confirm_cancel_notification").should("be.visible").click();
    // check if it was sent successfully
    cy.dataCy("success_toast").should("be.visible");
  });
});

export {};
