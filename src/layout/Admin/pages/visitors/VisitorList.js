import React, { useEffect, useState } from "react";
import {
  TextInput,
  List,
  Datagrid,
  useGetList,
  DateField,
  FunctionField,
  Filter,
  useRedirect,
  useNotify,
  SelectInput,
  WithListContext,
} from "react-admin";
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import PrintIcon from "@mui/icons-material/Print";
import { QrReader } from "@cmdnio/react-qr-reader";
import { CURRENT_EVENT } from "../../../../constants/events";

/** Must match the combined search `TextInput` `source` exactly. */
const VISITOR_SEARCH_SOURCE =
  "shortCode,email,phoneNumber,firstName,lastName";

const HIGHLIGHT_MARK_SX = {
  backgroundColor: "#fef3c7",
  color: "inherit",
  px: 0.5,
  py: 0.125,
  borderRadius: "4px",
  boxDecorationBreak: "clone",
  WebkitBoxDecorationBreak: "clone",
};

const HighlightText = ({ text, query }) => {
  const raw = text == null || text === "" ? "" : String(text);
  const q = query == null ? "" : String(query).trim();
  if (!raw) return "—";
  if (!q) return raw;

  const parts = [];
  const lowerRaw = raw.toLowerCase();
  const lowerQ = q.toLowerCase();
  let start = 0;
  let idx = lowerRaw.indexOf(lowerQ);
  let key = 0;

  while (idx !== -1) {
    if (idx > start) {
      parts.push(raw.slice(start, idx));
    }
    parts.push(
      <Box component="mark" key={`h-${key++}`} sx={HIGHLIGHT_MARK_SX}>
        {raw.slice(idx, idx + q.length)}
      </Box>
    );
    start = idx + q.length;
    idx = lowerRaw.indexOf(lowerQ, start);
  }
  if (start < raw.length) {
    parts.push(raw.slice(start));
  }
  return parts.length ? parts : raw;
};

const VisitorFilter = ({ setFilters, searched, eventChoices, ...props }) => {
  const handleInputChange = (e) => {
    const hasLength = e.currentTarget.value.length > 0;
    if (setFilters && ((hasLength && !searched) || (!hasLength && searched))) {
      setFilters(hasLength);
    }
  };
  const isBasic = localStorage.getItem("userRole") === "basic";

  return (
    <Filter {...props}>
      {/* ra-data-hasura: comma-separated `source` → OR `_ilike` on each string field */}
      <TextInput
        label="Search"
        source={VISITOR_SEARCH_SOURCE}
        placeholder="Name, email, phone, or short code…"
        alwaysOn
        onChange={handleInputChange}
        sx={{ marginBottom: "4px", minWidth: "400px" }}
      />
      <SelectInput
        label="Type"
        source="type"
        choices={[
          { id: "B2B", name: "B2B" },
          { id: "GUEST", name: "GUEST" },
          { id: "VIP", name: "VIP" },
          { id: "VISITOR", name: "VISITOR" },
        ]}
        alwaysOn
        disabled={isBasic}
        emptyText="ALL"
      />
      <SelectInput
        label="Event"
        source="event"
        choices={eventChoices}
        alwaysOn
        emptyText="ALL"
      />
    </Filter>
  );
};

export const VisitorList = (props) => {
  const { data: eventUsersData } = useGetList("eventUsers", {
    pagination: { page: 1, perPage: 1000 },
    sort: { field: "event", order: "ASC" },
  });
  const eventChoices = Array.from(new Set((eventUsersData || []).map((x) => x.event)))
    .filter(Boolean)
    .map((event) => ({ id: event, name: event }));

  const { data: visitorInterestsData } = useGetList("visitorInterests", {
    pagination: { page: 1, perPage: 10000 },
    sort: { field: "id", order: "ASC" },
  });
  const [interestsTranslations, setInterestsTranslations] = useState({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searched, setSearched] = useState(false);
  const redirect = useRedirect();
  const notify = useNotify();
  const navigate = useNavigate();
  const isSmall = useMediaQuery((theme) => theme.breakpoints.down("md"));

  useEffect(() => {
    if (visitorInterestsData) {
      const translations = {};
      visitorInterestsData.forEach((interest) => {
        translations[String(interest.id)] = interest.translations;
      });
      setInterestsTranslations(translations);
    }
  }, [visitorInterestsData]);

  const renderInterests = (record) => {
    const ids = Array.isArray(record?.interestsIds) ? record.interestsIds : [];
    if (!ids.length) return null;

    return ids
      .map((interestId) => {
        const key = String(interestId);
        const translations = interestsTranslations?.[key];
        const name = translations?.en || translations?.am;
        return name || key;
      })
      .filter(Boolean)
      .join(", ");
  };

  const handleRowClick = (id) => {
    navigate(`/visitors/${id}`);
  };

  const handlePrint = async (userId) => {
    const apiUrl = `https://api.armauto.show/api/ticket/${userId}`;
    try {
      const newWindow = window.open(apiUrl, "_blank", "noopener,noreferrer");
      if (newWindow) {
        newWindow.onload = () => {
          const printButton = newWindow.document.createElement("button");
          printButton.textContent = "Print";
          printButton.style.position = "absolute";
          printButton.style.top = "10px";
          printButton.style.right = "10px";
          printButton.onclick = () => {
            newWindow.print();
          };
          newWindow.document.body.appendChild(printButton);
          newWindow.print();
        };
      } else {
        // eslint-disable-next-line no-console
        console.error("Failed to open new window for printing.");
      }
    } catch (error) {
      notify(`Error: ${error.message}`, { type: "error" });
    }
  };

  const isBasic = localStorage.getItem("userRole") === "basic";

  const handleFilter = (isFiltered) => {
    if (isBasic && isFiltered) {
      setSearched(true);
    } else {
      setSearched(false);
    }
  };

  const isMobileDevice = () => {
    return (
      typeof window.orientation !== "undefined" ||
      navigator.userAgent.indexOf("IEMobile") !== -1
    );
  };
  const constraints = isMobileDevice()
    ? { facingMode: "environment" }
    : { facingMode: "user" };

  const handleScanResult = (result) => {
    const text = result?.text;
    if (!text) return;
    redirect(`/visitors/${text}`);
    setIsDialogOpen(false);
  };

  return (
    <div>
      <Button
        onClick={() => setIsDialogOpen(true)}
        color="secondary"
        style={{ marginTop: "20px", marginRight: "20px", marginBottom: "10px", background: "#fca508", boxShadow: "none" }}
        variant="contained"
      >
        Scan the QR
      </Button>
      <Button
        onClick={() => redirect("/visitors/create")}
        color="secondary"
        style={{ marginTop: "20px", marginBottom: "10px", background: "#fca508", boxShadow: "none" }}
        variant="contained"
      >
        Add New
      </Button>
      <Dialog fullWidth={true} open={isDialogOpen} onClose={() => setIsDialogOpen(false)}>
        <DialogTitle>Scan QR Code</DialogTitle>
        <DialogContent>
          <QrReader constraints={constraints} onResult={handleScanResult} style={{ width: "100%" }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <List
        {...props}
        exporter={false}
        hasCreate={false}
        filters={
          <VisitorFilter
            setFilters={isBasic && handleFilter}
            searched={searched}
            eventChoices={eventChoices}
          />
        }
        filter={isBasic ? { type: "VISITOR" } : null}
        filterDefaultValues={isBasic ? { type: "VISITOR", event: CURRENT_EVENT } : { event: CURRENT_EVENT }}
        sort={{ field: "createdAt", order: "DESC" }}
        pagination={isBasic && !searched ? null : props.pagination}
      >
        <WithListContext
          render={({ data, filterValues }) => {
            const searchQuery = filterValues?.[VISITOR_SEARCH_SOURCE] ?? "";

            if (isSmall) {
              return (
                <Box sx={{ display: "grid", gap: 2 }}>
                  {(data || []).map((record) => {
                    const fullName =
                      `${record.firstName || ""} ${record.lastName || ""}`.trim() || "—";
                    const interests = renderInterests(record);

                    return (
                      <Card
                        key={record.id}
                        onClick={() => handleRowClick(record.id)}
                        sx={{
                          cursor: "pointer",
                          backgroundColor: "#f8f8f9",
                          borderRadius: 2,
                          boxShadow: "none",
                        }}
                      >
                        <CardContent sx={{ display: "grid", gap: 0.75 }}>
                          <Typography sx={{ fontWeight: 800, color: "#0b1726" }}>
                            <HighlightText text={fullName === "—" ? "" : fullName} query={searchQuery} />
                            {fullName === "—" ? "—" : null}
                          </Typography>

                          <Typography sx={{ color: "#5b6776" }} component="div">
                            <b>Email:</b>{" "}
                            {record.email ? (
                              <Box component="span" sx={{ color: "#032e42" }}>
                                <HighlightText text={record.email} query={searchQuery} />
                              </Box>
                            ) : (
                              "—"
                            )}
                          </Typography>
                          <Typography sx={{ color: "#5b6776" }}>
                            <b>Phone:</b>{" "}
                            <HighlightText text={record.phoneNumber} query={searchQuery} />
                          </Typography>
                          <Typography sx={{ color: "#5b6776" }}>
                            <b>Company:</b>{" "}
                            <HighlightText text={record.companyName} query={searchQuery} />
                          </Typography>
                          <Typography sx={{ color: "#5b6776" }}>
                            <b>Short code:</b>{" "}
                            <HighlightText text={record.shortCode} query={searchQuery} />
                          </Typography>
                          <Typography sx={{ color: "#5b6776" }}>
                            <b>Type:</b>{" "}
                            <HighlightText text={record.type} query={searchQuery} />
                          </Typography>
                          <Typography sx={{ color: "#5b6776" }}>
                            <b>Event:</b>{" "}
                            <HighlightText text={record.event} query={searchQuery} />
                          </Typography>
                          <Typography sx={{ color: "#5b6776" }}>
                            <b>Interests:</b>{" "}
                            <HighlightText text={interests} query={searchQuery} />
                          </Typography>
                          {record.notes ? (
                            <Typography sx={{ color: "#5b6776" }}>
                              <b>Notes:</b>{" "}
                              <HighlightText text={record.notes} query={searchQuery} />
                            </Typography>
                          ) : null}

                          <Box sx={{ pt: 1 }}>
                            <Button
                              fullWidth
                              variant="contained"
                              color="secondary"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePrint(record.id);
                              }}
                            >
                              Print badge
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Box>
              );
            }

            return (
              <Datagrid rowClick={(id) => handleRowClick(id)} bulkActionButtons={false}>
                <FunctionField
                  label="First Name"
                  render={(record) => (
                    <HighlightText text={record.firstName} query={searchQuery} />
                  )}
                />
                <FunctionField
                  label="Last Name"
                  render={(record) => (
                    <HighlightText text={record.lastName} query={searchQuery} />
                  )}
                />
                <FunctionField
                  label="Email"
                  render={(record) =>
                    record.email ? (
                      <a href={`mailto:${record.email}`} style={{ color: "#032e42" }}>
                        <HighlightText text={record.email} query={searchQuery} />
                      </a>
                    ) : (
                      "—"
                    )
                  }
                />
                <FunctionField
                  label="Short Code"
                  render={(record) => (
                    <HighlightText text={record.shortCode} query={searchQuery} />
                  )}
                />
                <FunctionField
                  label="Phone Number"
                  render={(record) => (
                    <HighlightText text={record.phoneNumber} query={searchQuery} />
                  )}
                />
                <FunctionField
                  label="Interests"
                  render={(record) => (
                    <HighlightText text={renderInterests(record)} query={searchQuery} />
                  )}
                />
                <FunctionField
                  label="Company Name"
                  render={(record) => (
                    <HighlightText text={record.companyName} query={searchQuery} />
                  )}
                />
                <FunctionField
                  label="Notes"
                  render={(record) => (
                    <HighlightText text={record.notes} query={searchQuery} />
                  )}
                />
                <FunctionField
                  label="Type"
                  render={(record) => (
                    <HighlightText text={record.type} query={searchQuery} />
                  )}
                />
                <FunctionField
                  label="Event"
                  render={(record) => (
                    <HighlightText text={record.event} query={searchQuery} />
                  )}
                />
                <DateField source="createdAt" label="Created At" showTime />
                <FunctionField
                  label=""
                  render={(record) => (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrint(record.id);
                      }}
                      style={{ backgroundColor: "transparent", color: "#032e42" }}
                    >
                      <PrintIcon color={"#032e42"} />
                    </Button>
                  )}
                />
              </Datagrid>
            );
          }}
        />
      </List>
    </div>
  );
};

