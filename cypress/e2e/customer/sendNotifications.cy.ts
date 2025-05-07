describe("Push notification", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });
  describe("When user use search feature", () => {
    it("when user use search feature", () => {
      // visit the send customer page
      cy.visit("/dashboard/customers");
      // click on the dropdown button
      cy.dataCy("trigger_dropdown").should("be.visible");
      // click on search bar
      cy.dataCy("show_search_bar").should("be.visible").click();
      // type text in search bar
      cy.dataCy("customer_search_bar").should("be.visible").clear().type("a b");
      // toast should not show
      cy.get(`[data-cy="error_toast"]`).should("not.exist");
    });
  });
  describe("Send push notification to one customers", () => {
    it("send push notification to one customers", () => {
      // visit the send customer page
      cy.visit("/dashboard/customers");
      // click on the dropdown button
      cy.dataCy("trigger_dropdown").should("be.visible").first().click();
      // click on the send notification button
      cy.dataCy("send_push_notifications").should("be.visible").click();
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
    });
  });
});

export {};
