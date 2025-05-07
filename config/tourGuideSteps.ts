import { Driver, DriveStep } from "driver.js";

export const INTEGRATION_GUIDE_STEPS = (): DriveStep[] => [
  {
    element: ".tour-guide-integration",
    popover: {
      title: "Welcome aboard 👋",
      description: "Welcome to our integration guide! Let's get started.",
    },
  },
  {
    popover: {
      title: "SendGrid Integration",
      description:
        "Connect your merchant account with SendGrid to leverage powerful email marketing tools and enhance communication with your customers.",
    },
    element: ".sendgrid-integration",
  },
];

export const ITEMS_GUIDE_STEPS = (driverObj: Driver): DriveStep[] => {
  return [
    {
      element: ".tour-guide-items",
      popover: {
        title: "Welcome to the Items Page! 🛍️",
        description:
          "Let's explore the features and actions available for managing your items.",
        side: "top",
      },
    },
    {
      element: ".items-filters",
      popover: {
        title: "Filters",
        description:
          "You have the option to view your items according to particular criteria like categories, locations, and schedules. Additionally, you can refine your view based on visibility, allowing you to display all visible items, all hidden items, or both.",
      },
    },
    {
      element: ".items-visibility",
      popover: {
        title: "Visibility",
        description:
          "Swiftly toggle the visibility of individual items within the app. Once visibility is toggled off, the item will cease to appear on the mobile application and vice versa.",
      },
    },
    {
      element: ".items-upsell",
      popover: {
        title: "Upsell",
        description:
          "As customers add items to their cart, upsell items are recommended to them just before they proceed to checkout. This enables you to promote these items more effectively. Enabling the upsell toggle for a specific item will include that item in the list of suggested items.",
      },
    },
    {
      element: ".items-select",
      popover: {
        title: "Select",
        description:
          "In order to perform an action on a single item, you must first select the item, after which the action menu bar will appear, presenting you with the available actions to take. You can also choose multiple items simultaneously.",
        onNextClick: (element) => {
          if (element) {
            (element as HTMLElement).click();
          }
          driverObj.moveNext();
        },
      },
    },
    {
      element: ".items-floating-menu",
      popover: {
        title: "Floating Action Menu",
        description:
          "This is the floating action menu that appears when you select one or more items. The following steps will guide you through the various actions available in this menu.",
      },
    },
    {
      element: ".items-more-options",
      popover: {
        title: "Advanced Actions",
        description:
          "Unlock a suite of advanced actions that you can perform on your selected item(s) to streamline your workflow and manage your inventory more efficiently.",
      },
    },
    {
      element: ".items-assign-to-category",
      popover: {
        title: "Assign to Category",
        description:
          "This action will allocate the chosen item(s) to any category of your preference that already exists.",
      },
    },
    {
      element: ".items-promote-item ",
      popover: {
        title: "Promote Item / Cancel Promotion",
        description:
          "Promoting an item will showcase it in the promoted items section of your mobile app, increasing its visibility to customers. If the item is already promoted, you can cancel the promotion to remove it from the promoted items section. Tip: Ensure that promoted items include appealing images.",
      },
    },
    {
      element: ".items-edit-modal",
      popover: {
        title: "Edit Product",
        description:
          "Modify various aspects of a product, such as its category, images, promotion settings, modifiers, and tags, to keep your product information up to date and effectively showcase your offerings to customers.",
        onNextClick: (element) => {
          if (element) {
            (element as HTMLElement).click();
          }
          driverObj.moveNext();
        },
      },
    },
    {
      element: ".items-edit-modal-temporary",
      popover: {
        title: "Editing Your Product",
        description:
          "In this modal, you have the ability to make changes to your product's details, allowing you to keep your product information current and enticing to potential customers.",
      },
    },
    {
      element: ".items-edit-modal-categories",
      popover: {
        title: "Assign or Change Product Category",
        description:
          "Easily categorize your product by selecting an existing category or assigning it to a new one. This helps customers find your product more quickly and allows you to organize your offerings effectively.",
      },
    },
    {
      element: ".items-edit-modal-images",
      popover: {
        title: "Manage Product Images",
        description:
          "Upload high-quality images to showcase your product and attract customers. You can also select a primary image that will be displayed first, ensuring your product makes a great first impression.",
      },
    },
    {
      element: ".items-edit-modal-link",
      popover: {
        title: "Create a Deep Link",
        description:
          "Generate a unique link that directs customers from your website to a specific product within your mobile app. This seamless connection enhances the user experience and encourages customers to explore your app.",
      },
    },
    {
      element: ".items-edit-modal-promotion",
      popover: {
        title: "Promote Your Product",
        description:
          "Increase your product's visibility by promoting it on the home screen. You can also add a compelling promotion text, such as 'Best Seller', which will be displayed on the top right corner of your product, grabbing customers' attention.",
      },
    },
    {
      element: ".items-edit-modal-modifiers",
      popover: {
        title: "Show or hide modifiers",
        description:
          "With this action, you will be able to view the modifiers assigned to a specific item and you can as well hide the modifier from displaying when a customer tries to buy the item.",
      },
    },
    {
      element: ".items-edit-modal-tags",
      popover: {
        title: "Add Product Tags",
        description:
          "Tags offer an improved method to assist your customers in discovering the most suitable product(s) for their needs.",
        onNextClick: () => {
          const closeButton = document.querySelector('div[aria-label="Close"]');
          if (closeButton) {
            (closeButton as HTMLElement).click();
          }
          driverObj.moveNext();
        },
      },
    },

    {
      element: ".items-undo-selected",
      popover: {
        title: "Clear Selection",
        description:
          "If you have selected multiple items and wish to start over, you can use this action to deselect all the currently selected items in one go.",
        onNextClick: (element) => {
          const menu = document.querySelector(".items-more-options");
          const isDropdownOpen = menu?.getAttribute("aria-expanded") === "true";

          if (menu && isDropdownOpen) {
            (menu as HTMLElement).click();
          }

          if (element) {
            (element as HTMLElement).click();
          }

          driverObj.moveNext();
        },
      },
    },
  ];
};
export const CATEGORIES_GUIDE_STEPS = (driverObj: Driver): DriveStep[] => {
  return [
    {
      element: ".tour-guide-items",
      popover: {
        title: "Welcome to the categories Page! 🛍️",
        description:
          "Let's explore the features and actions available for managing your items.",
        side: "top",
      },
    },
    {
      element: ".categories-filters",
      popover: {
        title: "Filters",
        description:
          "Sort categories based on their visibility and type. When visibility is disabled for a category, it will be hidden on the mobile app, and vice versa. There are two distinct types of categories: those derived from your Square POS and those created within the Per Diem dashboard.",
      },
    },
    {
      element: ".categories-add-category",
      popover: {
        title: "Add category",
        description:
          "To include a category, simply click on this button and provide the category name along with its description.",
      },
    },
    {
      element: ".categories-more-options",
      popover: {
        title: "Menu Actions",
        description:
          "Unlock a suite of advanced actions that you can perform on your category.",
        onNextClick: (element) => {
          if (element) {
            (element as HTMLElement).click();
          }
          driverObj.moveNext();
        },
      },
    },
    {
      element: ".categories-visibility",
      popover: {
        title: "Visibility",
        description:
          "Swiftly toggle the visibility of categories within the app. Once visibility is toggled off, the categories will cease to appear on the mobile application and vice versa.",
      },
    },
    {
      element: ".categories-move-to-top",
      popover: {
        title: "Move to top",
        description:
          "Repositioning a category to the top will elevate its display order on the mobile app, positioning it as the first category visible to customers in the list.",
      },
    },
    {
      element: ".categories-assign-menu",
      popover: {
        title: "Assign items",
        description:
          "You have the option to allocate items to a specific category, which will then showcase those items within the app under the designated category.",
      },
    },
    {
      element: ".categories-edit-menu",
      popover: {
        title: "Edit category",
        description:
          "You're able to modify the name and description of a category created on the Per Diem dashboard. However, this action isn't applicable to categories gotten from Square.",
      },
    },
    {
      element: ".categories-delete-menu",
      popover: {
        title: "Delete category",
        description:
          "This action will permanently remove the category from the system. This functionality is exclusive to categories created on the Per Diem dashboard.",
      },
    },
  ];
};
