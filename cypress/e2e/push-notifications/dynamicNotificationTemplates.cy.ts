describe("Dynamic notification templates", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("Create dynamic notification template", () => {
    it("create dynamic notification", () => {
      // visit the send notification page
      cy.visit("/dashboard/push-notifications");

      // click on the dynamic notifications Accordion
      cy.dataCy("dynamic_notifications").should("be.visible").click();

      // click on the create dynamic notification template button
      cy.dataCy("create_a_template").should("be.visible").click();

      // seletc notification type
      cy.dataCy("dynamic_notification_type").should("be.visible").click();
      cy.dataCy("dynamic_notification_type_0").should("be.visible").click();

      // add subject
      cy.dataCy("dynamic_template_subject")
        .should("be.visible")
        .clear()
        .type("This is test notification template");

      // add message
      cy.dataCy("dynamic_template_body")
        .should("be.visible")
        .clear()
        .type(
          "You have received a notification. Please check your app for more details.",
        );

      // create notification template
      cy.dataCy("dynamic_notification_template_submit")
        .should("be.visible")
        .click();
      // check if it was sent successfully
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("Edit dynamic notification template", () => {
    it("edit dynamic notification", () => {
      // visit the send notification page
      cy.visit("/dashboard/push-notifications");

      // click on the dynamic notifications Accordion
      cy.dataCy("dynamic_notifications").should("be.visible").click();

      // click on the edit dynamic notification template button
      cy.dataCy("edit_dynamic_notification_0").should("be.visible").click();

      // seletc notification type
      cy.dataCy("dynamic_notification_type").should("be.visible").click();
      cy.dataCy("dynamic_notification_type_0").should("be.visible").click();

      // add subject
      cy.dataCy("dynamic_template_subject")
        .should("be.visible")
        .clear()
        .type("This is test notification edited template");

      // add message
      cy.dataCy("dynamic_template_body")
        .should("be.visible")
        .clear()
        .type(
          "You have received a notification. Please check your app for more details.",
        );

      // edit notification template
      cy.dataCy("dynamic_notification_template_submit")
        .should("be.visible")
        .click();
      // check if it was sent successfully
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("Delete dynamic notification template", () => {
    it("delete dynamic notification", () => {
      // visit the send notification page
      cy.visit("/dashboard/push-notifications");

      // click on the dynamic notifications Accordion
      cy.dataCy("dynamic_notifications").should("be.visible").click();

      // click on delete button
      cy.dataCy("delete_dynamic_notification_0").should("be.visible").click();

      // click on confirmation button
      cy.dataCy("confirm_delete_dynamic_notification")
        .should("be.visible")
        .click();
      // check if it was sent successfully
      cy.dataCy("success_toast").should("be.visible");
    });
  });
});

export {};
