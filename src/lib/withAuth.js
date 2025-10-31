export function withAuth(handler, options = {}) {
  return async (context) => {
    const { req } = context;
    const token = req.cookies?.token || null;

    const {
      allowGuests = false,       
      blockRoles = [],          
      redirectIfBlocked = "/",   
      redirectIfGuest = "/",      
      redirectIfRoleBlocked = "/admin_panel",  
    } = options;

    if (!token) {
      if (allowGuests) {
        const guestProps = handler ? await handler(context) : { props: {} };
        return {
          ...guestProps,
          props: { ...guestProps.props, user: null },
        };
      }
      return { redirect: { destination: redirectIfGuest, permanent: false } };
    }

    try {
      let baseUrl = "";
      if (typeof window === "undefined") {
        const protocol = req.headers["x-forwarded-proto"] || "http";
        const host = req.headers.host;
        baseUrl = `${protocol}://${host}`;
      }

      // Verify token with backend
      const res = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        return { redirect: { destination: redirectIfBlocked, permanent: false } };
      }

      const { user } = await res.json();

      // Role restriction check
      if (blockRoles.includes(user.role)) {
        return {
          redirect: { destination: redirectIfRoleBlocked, permanent: false },
        };
      }

      // Call original handler and inject user
      const baseProps = handler ? await handler(context) : { props: {} };
      return {
        ...baseProps,
        props: { ...baseProps.props, user },
      };
    } catch (err) {
      console.error("SSR auth failed:", err);
      return { redirect: { destination: redirectIfBlocked, permanent: false } };
    }
  };
}
