import useRecievingMethod from "@/context/RecievingMethodContext";
import useGlobalRequest from "@/context/RequestContext";
import { CUSTOMER } from "@/lib/endpoints";
import analytics from "@/services/firebase-analytics";
import { useAuthStore } from "@/store/auth.store";
import useCartStore from "@/store/cart.store";
import { useNearestLocationStore } from "@/store/nearest-location.store";
import { useOutletStore } from "@/store/outlet.store";
import { usePaymentStore } from "@/store/payment.store";
import { useTokenStore } from "@/store/token.store";
import ProfileType from "@/types/Model/Profile/ProfileType";
import { router } from "expo-router";
import moment from "moment";
import { useEffect, useMemo, useState } from "react";

type Profile = {
  customer_id: number;
  first_name: string;
  last_name: string;
  email: string;
  mobile_no: string;
  date_of_birth?: string;
};
type BdayType = {
  day: string;
  month: {
    id: number;
    name: string;
  };
  year: string;
};

const useProfile = () => {
  const request = useGlobalRequest();
  const {
    customerId,
    phoneNumber,
    resetAuth,
    setCustomerInfo,
    setIsAuthenticated,
  } = useAuthStore();
  const { removeToken } = useTokenStore();
  const { setOutlet } = useOutletStore();
  const { setNearestLocation } = useNearestLocationStore();
  const { resetCart } = useCartStore();
  const { setRecievingMethod } = useRecievingMethod();
  const { reset } = usePaymentStore();

  const PROFILE = {
    customer_id: customerId as number,
    first_name: "",
    last_name: "",
    email: "",
    mobile_no: phoneNumber || "",
  };

  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);
  const [dateOfBirth, setDateOfBirth] = useState<BdayType | null>(null);
  const [profile, setProfile] = useState<Profile>(PROFILE);

  const validateProfile = (data: {
    first_name?: string;
    last_name?: string;
    email?: string;
    mobile_no?: string;
    date_of_birth?: string;
  }): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!data.first_name?.trim()) errors.push("First name is required.");
    if (!data.last_name?.trim()) errors.push("Last name is required.");
    if (!data.email?.trim()) errors.push("Email is required.");
    if (!data.mobile_no?.trim()) errors.push("Mobile number is required.");

    return { isValid: errors.length === 0, errors };
  };

  const handleChangeBday = (field: keyof BdayType, value: any) => {
    setDateOfBirth(prev => ({
      ...(prev ?? { day: "", month: { id: 1, name: "" }, year: "" }),
      [field]: value,
    }));
  };

  const handleChangeProfile = (field: keyof ProfileType, value: any) => {
    setProfile(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const getProfile = async (signal: AbortSignal) => {
    if (!customerId) return alert("Something went wrong. Please try again.");

    const response = await request.get<{ data: ProfileType }>(
      CUSTOMER.profile + `?customer_id=${customerId}`,
      { signal }
    );

    if (response.isCancel) return;
    if (!response.success) return alert(response.errorMessage);

    const { id, ...rest } = response.data?.data || {};
    const modifiedData = {
      customer_id: id,
      ...rest,
      date_of_birth: response.data?.data?.date_of_birth || "",
    };

    setCustomerInfo({
      id,
      email: rest?.email,
      first_name: rest?.first_name,
      last_name: rest?.last_name,
    });

    setCurrentProfile(modifiedData);
    setProfile(modifiedData);

    if (
      isValidBirthday(
        convertDateToObject(response.data?.data?.date_of_birth || "")
      )
    )
      setDateOfBirth(
        convertDateToObject(response.data?.data?.date_of_birth || "")
      );
    else setDateOfBirth(null);

    //log to firebase
    await analytics().logScreenView({
      screen_class: "Profile Screen",
      screen_name: "Profile Screen",
    });
  };

  const updateProfile = async (signal: AbortSignal) => {
    if (!customerId) return alert("Something went wrong. Please try again.");

    const { isValid, errors } = validateProfile(profile);

    if (!isValid) {
      alert(errors);
      return;
    }

    const payload = {
      ...profile,
    };

    if (dateOfBirth) {
      if (isValidBirthday(dateOfBirth)) {
        payload.date_of_birth = moment(convertToDate(dateOfBirth)).format(
          "YYYY-MM-DD"
        );

        setProfile(prev => ({
          ...prev,
          date_of_birth: moment(convertToDate(dateOfBirth)).format(
            "YYYY-MM-DD"
          ),
        }));
      } else {
        setProfile(prev => ({
          ...prev,
          date_of_birth: "",
        }));
        return alert("Invalid date of birth");
      }
    }

    const response = await request.post<{ data: ProfileType }>(
      CUSTOMER.profile,
      payload,
      { signal }
    );

    if (response.isCancel) return;
    if (!response.success) {
      return alert(response.errorMessage);
    }

    await getProfile(signal);
  };

  function convertToDate(value: {
    day: string;
    month: { id: number; name: string };
    year: string;
  }): Date {
    const { day, month, year } = value;
    return new Date(Number(year), month.id - 1, Number(day));
  }

  function convertDateToObject(dateString: string) {
    const date = new Date(dateString);

    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    return {
      day: date.getDate().toString(),
      month: {
        id: date.getMonth() + 1, // JavaScript months are 0-based
        name: monthNames[date.getMonth()],
      },
      year: date.getFullYear().toString(),
    };
  }

  function isValidBirthday(dateOfBirth: {
    day: string;
    month: { id: number; name: string };
    year: string;
  }): boolean {
    const { day, month, year } = dateOfBirth;

    // Ensure values exist and are numeric
    if (
      !day ||
      !month?.id ||
      !year ||
      isNaN(Number(day)) ||
      isNaN(Number(year))
    )
      return false;

    // Convert to Date
    const date = new Date(Number(year), month.id - 1, Number(day));

    // Check if date is valid
    if (isNaN(date.getTime())) return false;

    // Ensure date matches the original input (prevents invalid dates like Feb 30)
    if (
      date.getDate() !== Number(day) ||
      date.getMonth() + 1 !== month.id ||
      date.getFullYear() !== Number(year)
    ) {
      return false;
    }

    // Ensure it's in the past and not older than 150 years
    const today = new Date();
    const minYear = today.getFullYear() - 150; // Max age 150 years
    if (date >= today || Number(year) < minYear) return false;

    return true;
  }

  // Check if profile has changes compared to currentProfile
  const hasChanges = useMemo(() => {
    return JSON.stringify(profile) !== JSON.stringify(currentProfile);
  }, [profile, currentProfile]);

  const handleLogout = () => {
    router.replace("/login");
    removeToken();
    setNearestLocation(null);
    setOutlet(null);
    resetCart();
    setRecievingMethod(null);
    setIsAuthenticated(false);
    resetAuth();
    reset();
    return;
  };

  useEffect(() => {
    if (!dateOfBirth) return;
    setProfile(prev => ({
      ...prev,
      date_of_birth: moment(convertToDate(dateOfBirth)).format("YYYY-MM-DD"),
    }));
  }, [dateOfBirth]);

  return {
    profile,
    getProfile,
    handleChangeProfile,
    hasChanges,
    updateProfile,
    handleLogout,
    dateOfBirth,
    handleChangeBday,
  };
};

export default useProfile;
