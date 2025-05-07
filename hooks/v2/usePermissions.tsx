import {
  PERMISSIONS,
  USER_ACCESS_LEVEL,
  USER_TYPES,
} from "../../config/constants";
import { User, UserPermissionNameType } from "../../types";

const usePermissions = (user: User | null) => {
  const hasPermission = (permissionName: UserPermissionNameType) => {
    if (user?.type === USER_TYPES.ADMIN) {
      return true;
    }
    return PERMISSIONS[permissionName]?.includes(String(user?.access_level));
  };

  const canUserMutate = (
    locationIds: string[],
    all_locations?: boolean,
  ): boolean => {
    const { type, access_level, permissions } = user || {};

    const isAdmin = type === USER_TYPES.ADMIN;
    const isOwner = access_level === USER_ACCESS_LEVEL.OWNER;
    const isGeneralManager = access_level === USER_ACCESS_LEVEL.GENERAL_MANAGER;
    const isEmployee = access_level === USER_ACCESS_LEVEL.EMPLOYEE;
    const hasAllLocationsPermission = permissions?.location?.all_locations;

    if (isEmployee) {
      return false;
    }

    if (isAdmin || isOwner || hasAllLocationsPermission || isGeneralManager) {
      return true;
    }

    if (all_locations) {
      return false;
    }

    const userLocationIds = permissions?.location?.location_ids || [];
    return locationIds?.every((id) => userLocationIds.includes(id));
  };

  return { hasPermission, canUserMutate };
};

export default usePermissions;
