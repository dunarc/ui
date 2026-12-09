/** The name of a component's page, such as "OTP input" for otp-input. */
export const titleOf = (name: string) => {
    const words = name.replaceAll('-', ' ').replace(/\b(otp|kpi|ai)\b/g, (word) => word.toUpperCase());

    return words.charAt(0).toUpperCase() + words.slice(1);
};
