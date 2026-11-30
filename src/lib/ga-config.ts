// Inline GA4 bootstrap for the root document. Kept as a string so it runs
// before the app hydrates, and kept here so it can be tested.
//
// The check-in page is opened from a QR whose ?c= / ?s= value is a bearer
// code. The page strips it from the address bar, but only after hydration,
// which is after this config call would have read the full URL. So on
// /checkin the page location sent to analytics never includes the query.
export const GA_MEASUREMENT_ID = "G-P32BTLV84G";

export const GA_INLINE_SCRIPT = `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              (function(){
                var p = window.location.pathname;
                var o = {};
                if (/^\\/checkin\\/?$/.test(p)) o.page_location = window.location.origin + p;
                gtag('config', '${GA_MEASUREMENT_ID}', o);
              })();
            `;
