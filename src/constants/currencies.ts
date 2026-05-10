export const acceptedCurrencies = [
    { code: 'USD', name: '(USD) United States Dollar', symbol: '$' },
    { code: 'EUR', name: '(EUR) Euro', symbol: '€' },
    { code: 'GBP', name: '(GBP) British Pound Sterling', symbol: '£' },
    { code: 'INR', name: '(INR) Indian Rupee', symbol: '₹' },
    // // Add more currencies as needed
    // { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    // { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    // { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    // { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr.' },
    // { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
    // { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
    // { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
    // { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$' },
    // { code: 'SEK', name: 'Swedish Krona', symbol: 'kr' },
    // { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr' },
    // { code: 'MXN', name: 'Mexican Peso', symbol: '$' },
    // { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
    // { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$' },
    // { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
    // { code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
    // { code: 'RUB', name: 'Russian Ruble', symbol: '₽' },
];

export const getCurrencySymbol = (currencyCode: string) => {
    const currency = acceptedCurrencies.find(c => c.code === currencyCode);
    // console.log({ currency, currencyCode });

    return currency ? currency.symbol : '';
};