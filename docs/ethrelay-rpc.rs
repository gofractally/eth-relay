/// @action serveSys
/// @brief Serve prepared queries and the public relay application. POST /pql executes a prepared request and GET /pql-schema returns the schema. Other paths resolve through the site folder.
/// @param request HTTP request including the original host, path, method, headers and body.
/// @auth The relay data and site are public. No signed-in user is required.
/// @return The matching HTTP reply, or no reply for an unhandled path.
fn serveSys() {}
