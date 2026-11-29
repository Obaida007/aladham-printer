--
-- PostgreSQL database dump
--

-- Dumped from database version 17.5
-- Dumped by pg_dump version 17.5

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.works DROP CONSTRAINT IF EXISTS "works_templateId_fkey";
ALTER TABLE IF EXISTS ONLY public.works DROP CONSTRAINT IF EXISTS "works_customerId_fkey";
ALTER TABLE IF EXISTS ONLY public.sheets DROP CONSTRAINT IF EXISTS "sheets_traderId_fkey";
ALTER TABLE IF EXISTS ONLY public.sheets DROP CONSTRAINT IF EXISTS "sheets_stockId_fkey";
ALTER TABLE IF EXISTS ONLY public.sheets DROP CONSTRAINT IF EXISTS "sheets_classId_fkey";
ALTER TABLE IF EXISTS ONLY public.sheet_moves DROP CONSTRAINT IF EXISTS "sheet_moves_sheetId_fkey";
ALTER TABLE IF EXISTS ONLY public.sheet_moves DROP CONSTRAINT IF EXISTS "sheet_moves_cardId_fkey";
ALTER TABLE IF EXISTS ONLY public.deliveries DROP CONSTRAINT IF EXISTS "deliveries_cardId_fkey";
ALTER TABLE IF EXISTS ONLY public.cards DROP CONSTRAINT IF EXISTS "cards_workId_fkey";
ALTER TABLE IF EXISTS ONLY public.cards DROP CONSTRAINT IF EXISTS "cards_customerId_fkey";
ALTER TABLE IF EXISTS ONLY public.card_sheets DROP CONSTRAINT IF EXISTS "card_sheets_sheetId_fkey";
ALTER TABLE IF EXISTS ONLY public.card_sheets DROP CONSTRAINT IF EXISTS "card_sheets_cardId_fkey";
ALTER TABLE IF EXISTS ONLY public.card_pricing DROP CONSTRAINT IF EXISTS "card_pricing_cardId_fkey";
DROP INDEX IF EXISTS public.works_name_idx;
DROP INDEX IF EXISTS public."works_customerId_idx";
DROP INDEX IF EXISTS public.stocks_name_key;
DROP INDEX IF EXISTS public.sheets_quantity_idx;
DROP INDEX IF EXISTS public.sheets_gramage_idx;
DROP INDEX IF EXISTS public."sheets_classId_gramage_idx";
DROP INDEX IF EXISTS public."sheet_moves_sheetId_idx";
DROP INDEX IF EXISTS public."sheet_moves_cardId_idx";
DROP INDEX IF EXISTS public."deliveries_cardId_idx";
DROP INDEX IF EXISTS public.customers_name_idx;
DROP INDEX IF EXISTS public."cards_serialNumber_key";
DROP INDEX IF EXISTS public.cards_kind_idx;
DROP INDEX IF EXISTS public."cards_isPriced_isWorked_isReceived_idx";
DROP INDEX IF EXISTS public."cards_finishedDay_idx";
DROP INDEX IF EXISTS public."cards_customerId_idx";
DROP INDEX IF EXISTS public.cardboard_classes_name_key;
DROP INDEX IF EXISTS public."card_sheets_sheetId_idx";
DROP INDEX IF EXISTS public."card_sheets_cardId_sheetId_key";
ALTER TABLE IF EXISTS ONLY public.works DROP CONSTRAINT IF EXISTS works_pkey;
ALTER TABLE IF EXISTS ONLY public.traders DROP CONSTRAINT IF EXISTS traders_pkey;
ALTER TABLE IF EXISTS ONLY public.templates DROP CONSTRAINT IF EXISTS templates_pkey;
ALTER TABLE IF EXISTS ONLY public.stocks DROP CONSTRAINT IF EXISTS stocks_pkey;
ALTER TABLE IF EXISTS ONLY public.sheets DROP CONSTRAINT IF EXISTS sheets_pkey;
ALTER TABLE IF EXISTS ONLY public.sheet_moves DROP CONSTRAINT IF EXISTS sheet_moves_pkey;
ALTER TABLE IF EXISTS ONLY public.deliveries DROP CONSTRAINT IF EXISTS deliveries_pkey;
ALTER TABLE IF EXISTS ONLY public.customers DROP CONSTRAINT IF EXISTS customers_pkey;
ALTER TABLE IF EXISTS ONLY public.cards DROP CONSTRAINT IF EXISTS cards_pkey;
ALTER TABLE IF EXISTS ONLY public.cardboard_classes DROP CONSTRAINT IF EXISTS cardboard_classes_pkey;
ALTER TABLE IF EXISTS ONLY public.card_sheets DROP CONSTRAINT IF EXISTS card_sheets_pkey;
ALTER TABLE IF EXISTS ONLY public.card_pricing DROP CONSTRAINT IF EXISTS card_pricing_pkey;
ALTER TABLE IF EXISTS public.works ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.traders ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.templates ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.stocks ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.sheets ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.sheet_moves ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.deliveries ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.customers ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.cards ALTER COLUMN "serialNumber" DROP DEFAULT;
ALTER TABLE IF EXISTS public.cards ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.cardboard_classes ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.card_sheets ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.works_id_seq;
DROP TABLE IF EXISTS public.works;
DROP SEQUENCE IF EXISTS public.traders_id_seq;
DROP TABLE IF EXISTS public.traders;
DROP SEQUENCE IF EXISTS public.templates_id_seq;
DROP TABLE IF EXISTS public.templates;
DROP SEQUENCE IF EXISTS public.stocks_id_seq;
DROP TABLE IF EXISTS public.stocks;
DROP SEQUENCE IF EXISTS public.sheets_id_seq;
DROP TABLE IF EXISTS public.sheets;
DROP SEQUENCE IF EXISTS public.sheet_moves_id_seq;
DROP TABLE IF EXISTS public.sheet_moves;
DROP SEQUENCE IF EXISTS public.deliveries_id_seq;
DROP TABLE IF EXISTS public.deliveries;
DROP SEQUENCE IF EXISTS public.customers_id_seq;
DROP TABLE IF EXISTS public.customers;
DROP SEQUENCE IF EXISTS public."cards_serialNumber_seq";
DROP SEQUENCE IF EXISTS public.cards_id_seq;
DROP TABLE IF EXISTS public.cards;
DROP SEQUENCE IF EXISTS public.cardboard_classes_id_seq;
DROP TABLE IF EXISTS public.cardboard_classes;
DROP SEQUENCE IF EXISTS public.card_sheets_id_seq;
DROP TABLE IF EXISTS public.card_sheets;
DROP TABLE IF EXISTS public.card_pricing;
DROP TYPE IF EXISTS public."SheetMoveReason";
DROP TYPE IF EXISTS public."CardKind";
--
-- Name: CardKind; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."CardKind" AS ENUM (
    'ORDER',
    'VARIOUS',
    'BOOK',
    'NSHRA'
);


--
-- Name: SheetMoveReason; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."SheetMoveReason" AS ENUM (
    'CARD_CONSUME',
    'CARD_RELEASE',
    'PURCHASE',
    'ADJUSTMENT'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: card_pricing; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.card_pricing (
    "cardId" bigint NOT NULL,
    "colorPrice1" numeric(14,4) DEFAULT 0 NOT NULL,
    "colorPrice2" numeric(14,4) DEFAULT 0 NOT NULL,
    "colorPrice3" numeric(14,4) DEFAULT 0 NOT NULL,
    "uvPrice" numeric(14,4) DEFAULT 0 NOT NULL,
    "matPrice" numeric(14,4) DEFAULT 0 NOT NULL,
    "lamPrice" numeric(14,4) DEFAULT 0 NOT NULL,
    "notePrice" numeric(14,4) DEFAULT 0 NOT NULL,
    harari numeric(14,4) DEFAULT 0 NOT NULL,
    bals numeric(14,4) DEFAULT 0 NOT NULL,
    kharez numeric(14,4) DEFAULT 0 NOT NULL,
    tagmea numeric(14,4) DEFAULT 0 NOT NULL,
    lask numeric(14,4) DEFAULT 0 NOT NULL,
    tarkem numeric(14,4) DEFAULT 0 NOT NULL,
    "sormPrice" numeric(14,4) DEFAULT 0 NOT NULL,
    "sormNum" numeric(14,4) DEFAULT 0 NOT NULL,
    "gtoPrice" numeric(14,4) DEFAULT 0 NOT NULL,
    "gtoNum" numeric(14,4) DEFAULT 0 NOT NULL,
    kleshi numeric(14,4) DEFAULT 0 NOT NULL,
    kalep numeric(14,4) DEFAULT 0 NOT NULL,
    "runningTotal" numeric(16,4) DEFAULT 0 NOT NULL,
    "prepressTotal" numeric(16,4) DEFAULT 0 NOT NULL,
    "unitPrice" numeric(16,4) DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: card_sheets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.card_sheets (
    id bigint NOT NULL,
    "cardId" bigint NOT NULL,
    "sheetId" bigint NOT NULL,
    quantity integer NOT NULL,
    "salePrice" numeric(14,4) DEFAULT 0 NOT NULL,
    tafsel integer DEFAULT 0 NOT NULL,
    "wastePercent" integer DEFAULT 0 NOT NULL,
    "weightKg" numeric(12,3) DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: card_sheets_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.card_sheets_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: card_sheets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.card_sheets_id_seq OWNED BY public.card_sheets.id;


--
-- Name: cardboard_classes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cardboard_classes (
    id integer NOT NULL,
    name character varying(80) NOT NULL
);


--
-- Name: cardboard_classes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cardboard_classes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cardboard_classes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cardboard_classes_id_seq OWNED BY public.cardboard_classes.id;


--
-- Name: cards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cards (
    id bigint NOT NULL,
    kind public."CardKind" NOT NULL,
    "serialNumber" integer NOT NULL,
    "customerId" integer NOT NULL,
    "workId" bigint,
    "workName" character varying(160) NOT NULL,
    "formWidth" numeric(10,2) NOT NULL,
    "formLength" numeric(10,2) NOT NULL,
    repeat integer NOT NULL,
    gramage integer DEFAULT 0 NOT NULL,
    "templateNumber" character varying(50),
    amount integer NOT NULL,
    kabsat integer NOT NULL,
    takem integer,
    "takemNum" integer,
    tarkem character varying(50),
    color1 character varying(80) DEFAULT ''::character varying NOT NULL,
    color2 character varying(80) DEFAULT ''::character varying NOT NULL,
    color3 character varying(80) DEFAULT ''::character varying NOT NULL,
    uv smallint DEFAULT 0 NOT NULL,
    lam smallint DEFAULT 0 NOT NULL,
    mat smallint DEFAULT 0 NOT NULL,
    tebo boolean DEFAULT false NOT NULL,
    brezo boolean DEFAULT false NOT NULL,
    bals boolean DEFAULT false NOT NULL,
    sorm boolean DEFAULT false NOT NULL,
    "sormNum" character varying(10),
    gto boolean DEFAULT false NOT NULL,
    "gtoNum" character varying(10),
    note text DEFAULT ''::text NOT NULL,
    "receivedDay" date NOT NULL,
    "finishedDay" date NOT NULL,
    "isPrepare" boolean DEFAULT false NOT NULL,
    "isPriced" boolean DEFAULT false NOT NULL,
    "isWorked" boolean DEFAULT false NOT NULL,
    "isReceived" boolean DEFAULT false NOT NULL,
    "isPrinted" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: cards_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cards_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cards_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cards_id_seq OWNED BY public.cards.id;


--
-- Name: cards_serialNumber_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public."cards_serialNumber_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cards_serialNumber_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public."cards_serialNumber_seq" OWNED BY public.cards."serialNumber";


--
-- Name: customers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customers (
    id integer NOT NULL,
    name character varying(120) NOT NULL,
    code character varying(50),
    phone character varying(50),
    mobile character varying(50),
    fax character varying(50),
    email character varying(120),
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: customers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.customers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: customers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.customers_id_seq OWNED BY public.customers.id;


--
-- Name: deliveries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.deliveries (
    id bigint NOT NULL,
    "cardId" bigint NOT NULL,
    number character varying(50),
    amount integer NOT NULL,
    inside integer DEFAULT 0 NOT NULL,
    date date NOT NULL,
    note text DEFAULT ''::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: deliveries_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.deliveries_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: deliveries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.deliveries_id_seq OWNED BY public.deliveries.id;


--
-- Name: sheet_moves; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sheet_moves (
    id bigint NOT NULL,
    "sheetId" bigint NOT NULL,
    "cardId" bigint,
    reason public."SheetMoveReason" NOT NULL,
    delta integer NOT NULL,
    balance integer NOT NULL,
    note text DEFAULT ''::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: sheet_moves_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sheet_moves_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sheet_moves_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sheet_moves_id_seq OWNED BY public.sheet_moves.id;


--
-- Name: sheets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sheets (
    id bigint NOT NULL,
    "traderId" integer NOT NULL,
    "stockId" integer NOT NULL,
    "classId" integer NOT NULL,
    doc_number integer,
    gramage integer NOT NULL,
    code character varying(50),
    width numeric(10,2) NOT NULL,
    length numeric(10,2) NOT NULL,
    source character varying(80),
    price numeric(14,4) DEFAULT 0 NOT NULL,
    "priceByWeight" boolean DEFAULT false NOT NULL,
    "purchaseDate" date,
    quantity integer DEFAULT 0 NOT NULL,
    "originalQty" integer DEFAULT 0 NOT NULL,
    "displayOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: sheets_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sheets_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sheets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sheets_id_seq OWNED BY public.sheets.id;


--
-- Name: stocks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stocks (
    id integer NOT NULL,
    name character varying(80) NOT NULL
);


--
-- Name: stocks_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stocks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stocks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stocks_id_seq OWNED BY public.stocks.id;


--
-- Name: templates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.templates (
    id integer NOT NULL,
    width numeric(10,2) NOT NULL,
    length numeric(10,2) NOT NULL,
    repeat integer NOT NULL,
    "templateNumber" character varying(50) NOT NULL,
    measure character varying(80) NOT NULL,
    gramage integer NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: templates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.templates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: templates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.templates_id_seq OWNED BY public.templates.id;


--
-- Name: traders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.traders (
    id integer NOT NULL,
    name character varying(120) NOT NULL,
    phone character varying(50),
    fax character varying(50),
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: traders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.traders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: traders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.traders_id_seq OWNED BY public.traders.id;


--
-- Name: works; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.works (
    id bigint NOT NULL,
    name character varying(120) NOT NULL,
    "customerId" integer NOT NULL,
    "templateId" integer NOT NULL,
    uv smallint DEFAULT 0 NOT NULL,
    lam smallint DEFAULT 0 NOT NULL,
    mat smallint DEFAULT 0 NOT NULL,
    bals boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: works_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.works_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: works_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.works_id_seq OWNED BY public.works.id;


--
-- Name: card_sheets id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.card_sheets ALTER COLUMN id SET DEFAULT nextval('public.card_sheets_id_seq'::regclass);


--
-- Name: cardboard_classes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cardboard_classes ALTER COLUMN id SET DEFAULT nextval('public.cardboard_classes_id_seq'::regclass);


--
-- Name: cards id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cards ALTER COLUMN id SET DEFAULT nextval('public.cards_id_seq'::regclass);


--
-- Name: cards serialNumber; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cards ALTER COLUMN "serialNumber" SET DEFAULT nextval('public."cards_serialNumber_seq"'::regclass);


--
-- Name: customers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers ALTER COLUMN id SET DEFAULT nextval('public.customers_id_seq'::regclass);


--
-- Name: deliveries id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.deliveries ALTER COLUMN id SET DEFAULT nextval('public.deliveries_id_seq'::regclass);


--
-- Name: sheet_moves id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sheet_moves ALTER COLUMN id SET DEFAULT nextval('public.sheet_moves_id_seq'::regclass);


--
-- Name: sheets id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sheets ALTER COLUMN id SET DEFAULT nextval('public.sheets_id_seq'::regclass);


--
-- Name: stocks id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stocks ALTER COLUMN id SET DEFAULT nextval('public.stocks_id_seq'::regclass);


--
-- Name: templates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.templates ALTER COLUMN id SET DEFAULT nextval('public.templates_id_seq'::regclass);


--
-- Name: traders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.traders ALTER COLUMN id SET DEFAULT nextval('public.traders_id_seq'::regclass);


--
-- Name: works id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.works ALTER COLUMN id SET DEFAULT nextval('public.works_id_seq'::regclass);


--
-- Data for Name: card_pricing; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.card_pricing ("cardId", "colorPrice1", "colorPrice2", "colorPrice3", "uvPrice", "matPrice", "lamPrice", "notePrice", harari, bals, kharez, tagmea, lask, tarkem, "sormPrice", "sormNum", "gtoPrice", "gtoNum", kleshi, kalep, "runningTotal", "prepressTotal", "unitPrice", "createdAt", "updatedAt") FROM stdin;
1	12.0000	0.0000	0.0000	0.4000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.2000	0.0000	2500.0000	4.0000	0.0000	0.0000	15000.0000	9000.0000	948209.6000	34000.0000	94.8200	2026-11-15 08:57:01.696	2026-11-15 08:57:08.655
3	20.0000	20.0000	0.0000	1.0000	1.0000	2.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	1203.6000	0.0000	0.0000	2026-11-15 08:57:08.608	2026-11-15 08:57:08.658
5	5.0000	6.0000	11.0000	9.0000	8.0000	19.0000	7.0000	12.0000	13.0000	19.0000	20.0000	21.0000	14.0000	15.0000	3.0000	16.0000	4.0000	17.0000	18.0000	490079.3600	144.0000	44.5500	2026-11-15 08:57:08.614	2026-11-15 08:57:08.66
15	2.0000	3.0000	11.0000	7.0000	5.0000	6.0000	4.0000	12.0000	13.0000	8.0000	9.0000	10.0000	14.0000	17.0000	15.0000	18.0000	16.0000	19.0000	20.0000	284033.2400	582.0000	28.4000	2026-11-15 08:57:08.618	2026-11-15 08:57:08.663
45	1.0000	2.0000	3.0000	2.0000	1.0000	1.0000	0.0000	2.0000	1.0000	1.0000	1.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	0.0000	5805.0000	0.0000	1.1600	2026-11-23 13:09:05.462	2026-11-23 13:09:05.462
\.


--
-- Data for Name: card_sheets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.card_sheets (id, "cardId", "sheetId", quantity, "salePrice", tafsel, "wastePercent", "weightKg", "createdAt") FROM stdin;
1	1	1	675	1400.0000	4	16	125.830	2026-11-15 08:57:01.67
2	6	81	57	0.0000	4	18	10.870	2026-11-15 08:57:08.396
3	7	48	200	0.0000	4	12	35.540	2026-11-15 08:57:08.404
4	7	81	475	0.0000	4	18	90.590	2026-11-15 08:57:08.408
5	3	53	100	12.0000	2	2	10.300	2026-11-15 08:57:08.412
6	9	59	126	0.0000	4	16	23.490	2026-11-15 08:57:08.416
7	5	102	2	1.0000	2	31	0.320	2026-11-15 08:57:08.42
8	5	58	4203	2.0000	3	19	783.500	2026-11-15 08:57:08.423
9	5	53	946	3.0000	2	2	97.400	2026-11-15 08:57:08.427
10	5	110	548	4.0000	2	31	87.460	2026-11-15 08:57:08.431
11	10	225	600	0.0000	2	26	126.000	2026-11-15 08:57:08.434
12	11	222	100	0.0000	2	6	15.020	2026-11-15 08:57:08.438
13	4	120	675	0.0000	4	4	120.930	2026-11-15 08:57:08.442
14	2	58	675	0.0000	4	16	125.830	2026-11-15 08:57:08.446
15	12	84	225	0.0000	2	53	38.170	2026-11-15 08:57:08.45
16	13	44	56	0.0000	4	13	10.070	2026-11-15 08:57:08.454
17	15	53	2040	1.0000	5	19	210.040	2026-11-15 08:57:08.459
18	19	217	1300	0.0000	4	4	204.750	2026-11-15 08:57:08.463
19	21	217	1300	0.0000	4	4	204.750	2026-11-15 08:57:08.467
20	22	53	2040	0.0000	5	19	210.040	2026-11-15 08:57:08.472
21	24	53	2040	0.0000	5	19	210.040	2026-11-15 08:57:08.476
22	25	26	11	0.0000	24	0	1.610	2026-11-15 08:57:08.48
23	25	35	10	0.0000	27	1	1.660	2026-11-15 08:57:08.484
24	20	217	1300	0.0000	4	4	204.750	2026-11-15 08:57:08.489
25	26	217	1300	0.0000	4	4	204.750	2026-11-15 08:57:08.493
26	14	99	27	0.0000	44	2	4.810	2026-11-15 08:57:08.497
27	14	96	1	0.0000	12	11	0.050	2026-11-15 08:57:08.501
28	27	175	9	0.0000	24	0	1.700	2026-11-15 08:57:08.505
29	18	26	11	0.0000	24	0	1.610	2026-11-15 08:57:08.509
30	18	35	10	0.0000	27	1	1.660	2026-11-15 08:57:08.514
31	28	124	700	0.0000	1	16	226.800	2026-11-15 08:57:08.517
32	29	20	10	0.0000	70	0	1.750	2026-11-15 08:57:08.522
33	16	217	1300	0.0000	4	4	204.750	2026-11-15 08:57:08.526
34	23	53	2040	0.0000	5	19	210.040	2026-11-15 08:57:08.53
35	30	219	10	0.0000	27	6	1.750	2026-11-15 08:57:08.534
36	30	17	18	0.0000	15	5	1.720	2026-11-15 08:57:08.538
37	31	100	31	0.0000	22	0	4.620	2026-11-15 08:57:08.542
38	17	26	11	0.0000	24	0	1.610	2026-11-15 08:57:08.546
39	17	35	10	0.0000	27	1	1.660	2026-11-15 08:57:08.55
40	32	110	162	0.0000	4	9	25.850	2026-11-15 08:57:08.556
41	33	5	0	1.0000	290	0	0.000	2026-11-15 08:57:08.56
42	34	110	2882	1.0000	35	5	459.950	2026-11-15 08:57:08.564
43	35	97	287	1.0000	35	15	43.030	2026-11-15 08:57:08.568
44	36	96	0	1.0000	892	0	0.000	2026-11-15 08:57:08.572
45	37	96	631	1.0000	8	35	33.790	2026-11-15 08:57:08.577
46	38	5	0	1.0000	368	5	0.000	2026-11-15 08:57:08.581
47	39	247	140	1.0000	9	46	4.170	2026-11-15 08:57:08.585
48	40	94	0	1.0000	0	100	0.000	2026-11-15 08:57:08.589
49	41	94	0	1.0000	0	100	0.000	2026-11-15 08:57:08.593
50	42	8	58	1.0000	18	9	4.330	2026-11-15 08:57:08.597
51	43	8	1675	1.0000	6	24	125.080	2026-11-15 08:57:08.601
52	44	5	2	1.0000	875	0	0.140	2026-11-15 08:57:08.605
53	45	2	362	0.0000	4	12	64.320	2026-11-23 13:06:26.661
\.


--
-- Data for Name: cardboard_classes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cardboard_classes (id, name) FROM stdin;
1	كرتون أبيض
2	كرتون عادي
3	دوبلكس
4	we
5	الي
6	sssss
\.


--
-- Data for Name: cards; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cards (id, kind, "serialNumber", "customerId", "workId", "workName", "formWidth", "formLength", repeat, gramage, "templateNumber", amount, kabsat, takem, "takemNum", tarkem, color1, color2, color3, uv, lam, mat, tebo, brezo, bals, sorm, "sormNum", gto, "gtoNum", note, "receivedDay", "finishedDay", "isPrepare", "isPriced", "isWorked", "isReceived", "isPrinted", "createdAt", "updatedAt") FROM stdin;
1	ORDER	1	1	1	علبة نموذجية  *33 × 43	33.00	43.00	4	275	T-1001	10000	2700	\N	\N	\N	4 ألوان فرز			1	0	0	f	f	f	f	\N	f	\N	بطاقة مرجعية للتحقّق من الحسابات	2026-11-15	2026-11-22	f	f	f	f	f	2026-11-15 08:57:01.67	2026-11-15 08:57:01.67
2	ORDER	38	2	318	  زيمال اقراص 20قرص  *	33.00	43.00	4	275	312/A	12500	2700	\N	\N	\N				0	0	0	f	f	f	t	4	t	5		2010-02-05	2010-02-05	f	t	t	f	t	2026-11-15 08:57:08.272	2026-11-15 08:57:08.272
3	ORDER	2	3	221	 بولي ديرم كريم 40غ  *	35.00	52.00	9	275	12	0	200	\N	\N	\N	4 نيتبنيب يبيباتيب يبات			3	2	1	t	t	f	t	\N	t	\N	يبىيتبا يتابتي باتياب تياب تيايتبيبايب	2010-02-05	2010-02-05	f	t	f	f	t	2026-11-15 08:57:08.278	2026-11-15 08:57:08.278
4	ORDER	3	2	318	  زيمال اقراص 20قرص  *	33.00	43.00	4	275	312/A	10000	2700	\N	\N	\N	1	1	1	0	0	0	t	t	f	t	3	t	4	ndfkgdkfgdg dgd fkghdkgh dkhkdjfgkjdg djfgdkg dfgkdjhg dkjghkdjfhgkdjhgk dgkjdh fgkjdhgjkd kgjdh fgkjdhgkdj	2010-02-14	2010-02-14	f	f	t	f	t	2026-11-15 08:57:08.281	2026-11-15 08:57:08.281
5	ORDER	39	3	221	 بولي ديرم كريم 40غ  *	35.00	52.00	9	275	12	11000	5700	\N	\N	\N	1	2	3	3	2	1	t	t	f	t	3	t	4		2010-02-17	2010-02-17	f	t	t	t	t	2026-11-15 08:57:08.284	2026-11-15 08:57:08.284
6	ORDER	4	2	318	  زيمال اقراص 20قرص  *	33.00	43.00	4	275	312/A	122	230	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2010-03-05	2010-03-05	f	f	t	f	t	2026-11-15 08:57:08.288	2026-11-15 08:57:08.288
7	ORDER	7	2	318	  زيمال اقراص 20قرص  *	33.00	43.00	4	275	312/A	10000	2700	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2010-03-06	2010-03-06	f	f	t	f	t	2026-11-15 08:57:08.292	2026-11-15 08:57:08.292
8	ORDER	22	2	86	اوغماسيل1000 اقراص6قرص  *6	46.00	56.00	8	275	62	10111	1463	\N	\N	\N				1	0	0	f	f	f	f	\N	f	\N		2010-04-24	2010-04-24	f	f	f	f	t	2026-11-15 08:57:08.294	2026-11-15 08:57:08.294
9	ORDER	25	2	318	  زيمال اقراص 20قرص  *	33.00	43.00	4	275	312/A	1222	505	\N	\N	\N				0	0	0	f	f	f	t	5	t	6		2010-05-02	2010-05-02	f	f	f	f	t	2026-11-15 08:57:08.297	2026-11-15 08:57:08.297
10	ORDER	27	2	36	أنتي دول فورت 20كبسولة  *20	40.00	64.00	10	275	76	10000	1200	\N	\N	\N				0	0	0	f	f	f	t	4	f			2010-05-10	2010-05-10	f	f	f	f	t	2026-11-15 08:57:08.299	2026-11-15 08:57:08.299
11	ORDER	32	2	36	أنتي دول فورت 20كبسولة  *20	40.00	64.00	10	275	76	0	200	\N	\N	\N				0	0	0	f	f	f	f		f			2011-01-13	2011-01-13	f	f	f	f	t	2026-11-15 08:57:08.304	2026-11-15 08:57:08.304
12	ORDER	36	2	318	  زيمال اقراص 20قرص  *	33.00	43.00	4	275	312/A	1111	477	\N	\N	\N				0	0	0	f	f	f	f		f		لا يوجد اي ملا حظات /العدد لا يساوي العدد المطلوب	2011-01-24	2011-01-24	f	f	f	f	f	2026-11-15 08:57:08.307	2026-11-15 08:57:08.307
13	ORDER	37	2	318	  زيمال اقراص 20قرص  *	33.00	43.00	4	275	312/A	111	227	\N	\N	\N				0	0	0	f	f	f	f		f		يبيب  12 	2011-01-24	2011-01-24	f	f	f	f	f	2026-11-15 08:57:08.31	2026-11-15 08:57:08.31
14	VARIOUS	40	7	\N	عمل منوع	11.00	12.00	1	0	\N	1003	1203	\N	\N					2	1	0	t	t	f	t	1	t	2	ggg	2010-02-25	2010-01-31	f	f	t	f	t	2026-11-15 08:57:08.313	2026-11-15 08:57:08.313
15	VARIOUS	41	10	\N	عماد منوعة	30.00	20.00	1	0	\N	10000	10200	\N	\N	\N	1ض	1	1	2	1	0	t	t	t	t	\N	t	\N	للبلبل	2010-03-01	2010-03-03	f	t	f	f	t	2026-11-15 08:57:08.316	2026-11-15 08:57:08.316
16	VARIOUS	5	2	\N	تجريب منوعة	30.00	50.00	2	0	\N	10000	5200	\N	\N		1	3	2	1	0	3	t	t	t	t	3	t	4	ي	2010-03-04	2010-03-07	f	f	t	f	t	2026-11-15 08:57:08.319	2026-11-15 08:57:08.319
17	BOOK	6	5	\N	دفتر	11.00	22.00	2	0	\N	10	275	50	2	2T2222	1	2	3	3	2	1	t	t	t	t		t		ماال /العدد لا يساوي العدد المطلوب	2010-03-04	2010-03-09	f	t	t	f	t	2026-11-15 08:57:08.321	2026-11-15 08:57:08.321
18	BOOK	9	8	\N	دفتر	11.00	22.00	2	0	\N	10	275	50	2	2T2222	1	2	3	3	2	1	t	t	t	f		t	2	ماال\r\n	2010-03-04	2010-03-09	f	f	f	f	t	2026-11-15 08:57:08.324	2026-11-15 08:57:08.324
19	VARIOUS	10	2	\N	تجريب منوعة	30.00	50.00	2	0	\N	10000	5200	\N	\N	\N	1	3	2	0	2	3	t	t	t	t	\N	t	\N	ي	2010-03-04	2010-03-07	f	f	t	t	t	2026-11-15 08:57:08.326	2026-11-15 08:57:08.326
20	VARIOUS	11	2	\N	تجريب منوعة	30.00	50.00	2	0	\N	10000	5200	\N	\N	sdsdsd	1	3	2	0	2	3	t	t	t	t	\N	t	\N	ي	2010-03-04	2010-03-07	f	f	f	f	t	2026-11-15 08:57:08.329	2026-11-15 08:57:08.329
21	VARIOUS	16	2	\N	تجريب منوعة	30.00	50.00	2	0	\N	10000	5200	\N	\N	\N	1	3	2	0	2	3	t	t	t	t	\N	t	\N	ي	2010-03-12	2010-03-12	f	f	f	f	t	2026-11-15 08:57:08.331	2026-11-15 08:57:08.331
22	VARIOUS	17	10	\N	عماد منوعة	30.00	20.00	1	0	\N	10000	10200	\N	\N	\N	1ض	1	1	2	1	0	t	t	t	t	\N	t	\N	للبلبل	2010-03-12	2010-03-12	f	f	f	f	t	2026-11-15 08:57:08.333	2026-11-15 08:57:08.333
23	VARIOUS	18	10	\N	عماد منوعة	30.00	20.00	1	0	\N	10000	10200	\N	\N		1ض	1	1	2	1	0	t	t	t	t	8	t	9	للبلبل	2010-03-12	2010-03-12	f	f	f	f	t	2026-11-15 08:57:08.336	2026-11-15 08:57:08.336
24	VARIOUS	19	10	\N	عماد منوعة	30.00	20.00	1	0	\N	10000	10200	\N	\N	\N	1ض	1	1	2	1	0	t	t	t	t	\N	t	\N	للبلبل	2010-03-12	2010-03-12	f	f	f	f	t	2026-11-15 08:57:08.338	2026-11-15 08:57:08.338
25	BOOK	20	5	\N	دفتر	11.00	22.00	2	0	\N	10	275	50	2	2T2222	1	2	3	3	2	1	t	t	t	t	\N	t	\N	ماال\r\n	2010-03-12	2010-03-12	f	f	f	f	t	2026-11-15 08:57:08.341	2026-11-15 08:57:08.341
26	VARIOUS	21	2	\N	تجريب منوعة	30.00	50.00	2	0	\N	10000	5200	\N	\N	1111	1	3	2	0	2	3	t	t	t	t	\N	t	\N	ي	2010-03-12	2010-03-12	f	f	f	f	t	2026-11-15 08:57:08.344	2026-11-15 08:57:08.344
27	VARIOUS	26	6	\N	sdfsdf	22.00	11.00	1	0	\N	23	223	\N	\N					0	0	0	f	f	f	t	3	f			2010-05-02	2010-05-02	f	f	f	f	t	2026-11-15 08:57:08.346	2026-11-15 08:57:08.346
28	VARIOUS	31	5	\N	محمد	100.00	90.00	2	0	\N	1000	700	\N	\N					0	0	0	f	f	f	f		f			2011-01-12	2011-01-12	f	f	f	f	t	2026-11-15 08:57:08.349	2026-11-15 08:57:08.349
29	VARIOUS	33	2	\N	تجريب الطباعة	10.00	10.00	2	0	\N	1000	700	\N	\N					0	0	0	f	f	f	f		f			2011-01-13	2011-01-13	f	f	f	f	t	2026-11-15 08:57:08.351	2026-11-15 08:57:08.351
30	BOOK	34	5	\N	دفتر	11.00	22.00	2	0	\N	10	275	50	2	2T2222	1	2	3	3	2	1	t	t	t	t		t		ماال\r\n	2011-01-19	2011-01-19	f	f	f	f	f	2026-11-15 08:57:08.354	2026-11-15 08:57:08.354
31	VARIOUS	35	6	\N	dfsd	7.00	32.00	2	0	\N	1000	700	\N	\N					0	0	0	f	f	f	f		f		تحضير ننبل 122العدد لا يساوي العدد المطلوب	2011-01-24	2011-01-24	f	f	f	f	f	2026-11-15 08:57:08.356	2026-11-15 08:57:08.356
32	NSHRA	42	6	\N	نشرة2	30.00	40.00	1	0	\N	600	650	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2010-02-24	2010-02-24	f	f	t	f	t	2026-11-15 08:57:08.36	2026-11-15 08:57:08.36
33	NSHRA	8	2	\N	sad	1.00	12.00	1	0	\N	2	52	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2010-03-08	2010-03-08	f	f	f	f	t	2026-11-15 08:57:08.363	2026-11-15 08:57:08.363
34	NSHRA	12	10	\N	kkfg	12.00	12.00	12	0	\N	1210000	100883	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2010-03-11	2010-03-11	f	f	f	f	t	2026-11-15 08:57:08.365	2026-11-15 08:57:08.365
35	NSHRA	13	10	\N	jasd	11.00	11.00	1	0	\N	10000	10050	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2010-03-11	2010-03-11	f	f	f	f	t	2026-11-15 08:57:08.367	2026-11-15 08:57:08.367
36	NSHRA	14	5	\N	jkjdsf	1.00	2.00	1	0	\N	122	172	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2010-03-11	2010-03-11	f	f	t	t	t	2026-11-15 08:57:08.37	2026-11-15 08:57:08.37
37	NSHRA	15	3	\N	nana	12.00	12.00	2	0	\N	10000	5050	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2010-03-11	2010-03-11	f	f	f	f	t	2026-11-15 08:57:08.372	2026-11-15 08:57:08.372
38	NSHRA	23	6	\N	werwr	3.00	3.00	1	0	\N	33	83	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2010-04-25	2010-04-25	f	f	f	f	t	2026-11-15 08:57:08.374	2026-11-15 08:57:08.374
39	NSHRA	24	6	\N	asd	12.00	12.00	1	0	\N	1212	1262	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2010-05-01	2010-05-01	f	f	f	f	t	2026-11-15 08:57:08.377	2026-11-15 08:57:08.377
40	NSHRA	28	6	\N	عماد	90.00	20.00	2	0	\N	5	52	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2011-01-10	2011-01-10	f	f	f	f	t	2026-11-15 08:57:08.379	2026-11-15 08:57:08.379
41	NSHRA	43	2	\N	محمد	10.00	100.00	1	0	\N	2	52	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2011-01-10	2011-01-10	f	f	f	f	t	2026-11-15 08:57:08.381	2026-11-15 08:57:08.381
42	NSHRA	29	6	\N	j[vdf kavm ulh]	10.00	15.00	2	0	\N	2000	1050	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2011-01-10	2011-01-10	f	f	f	f	f	2026-11-15 08:57:08.384	2026-11-15 08:57:08.384
44	NSHRA	30	6	\N	wqeq	2.00	2.00	1	0	\N	2222	2272	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2011-01-11	2011-01-11	f	f	f	f	f	2026-11-15 08:57:08.388	2026-11-15 08:57:08.388
43	NSHRA	44	13	\N	lll	15.00	25.00	3	0	\N	30000	10050	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2011-01-10	2011-01-10	f	f	t	t	f	2026-11-15 08:57:08.386	2026-11-24 16:05:40.78
45	ORDER	45	2	318	  زيمال اقراص 20قرص  *	33.00	43.00	4	275	312/A	5000	1450	\N	\N	\N				0	0	0	f	f	f	f	\N	f	\N		2026-11-23	2026-11-30	f	t	t	t	f	2026-11-23 13:06:26.624	2026-11-25 08:54:08.653
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.customers (id, name, code, phone, mobile, fax, email, "createdAt", "updatedAt") FROM stdin;
1	شركة النموذج للصناعات	101	011-4444444	0933-000000	\N	info@example.com	2026-11-15 08:57:01.641	2026-11-15 08:57:01.641
2	ابن حيان	3	\N	\N	\N	\N	2026-11-15 08:57:06.333	2026-11-15 08:57:06.333
3	ميديكو	33	\N	\N	\N	\N	2026-11-15 08:57:06.337	2026-11-15 08:57:06.337
4	ميديوتيك	1					2026-11-15 08:57:06.339	2026-11-15 08:57:06.339
5	د احسان باخس	2	123123	12312312	12312312312	123123	2026-11-15 08:57:06.341	2026-11-15 08:57:06.341
6	الرينبو	3					2026-11-15 08:57:06.343	2026-11-15 08:57:06.343
7	الما	4					2026-11-15 08:57:06.345	2026-11-15 08:57:06.345
8	كريش	5					2026-11-15 08:57:06.347	2026-11-15 08:57:06.347
9	غسان مرقا-مايسة	6					2026-11-15 08:57:06.349	2026-11-15 08:57:06.349
10	السورية البيطرية	7					2026-11-15 08:57:06.35	2026-11-15 08:57:06.35
11	نسينتنسيب	8	123123	123	123	123	2026-11-15 08:57:06.352	2026-11-15 08:57:06.352
12	ثث	0099\\سش	12				2026-11-15 08:57:06.354	2026-11-15 08:57:06.354
13	asd	dsa					2026-11-15 08:57:06.356	2026-11-15 08:57:06.356
14	test	\N	0949041444	0949041444	\N	\N	2026-11-18 17:23:50.823	2026-11-18 17:23:50.823
\.


--
-- Data for Name: deliveries; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.deliveries (id, "cardId", number, amount, inside, date, note, "createdAt", "updatedAt") FROM stdin;
1	14	12	101	101	2010-02-25		2026-11-15 08:57:08.622	2026-11-15 08:57:08.622
2	19	1233	11	11	2010-04-24		2026-11-15 08:57:08.627	2026-11-15 08:57:08.627
3	19	11	111	111	2010-04-24		2026-11-15 08:57:08.628	2026-11-15 08:57:08.628
4	32	100	300	300	2010-04-26		2026-11-15 08:57:08.63	2026-11-15 08:57:08.63
5	6	12222	12	12	2010-05-04		2026-11-15 08:57:08.631	2026-11-15 08:57:08.631
6	36	12	10	10	2010-05-09		2026-11-15 08:57:08.633	2026-11-15 08:57:08.633
7	6	1	210	100	2010-05-31		2026-11-15 08:57:08.634	2026-11-15 08:57:08.634
8	6	100	100	100	2010-05-31		2026-11-15 08:57:08.636	2026-11-15 08:57:08.636
9	14	999999	1000	10	2010-05-31		2026-11-15 08:57:08.637	2026-11-15 08:57:08.637
10	14	11	103	11	2010-05-31		2026-11-15 08:57:08.639	2026-11-15 08:57:08.639
11	5	122	5000	10	2011-03-14		2026-11-15 08:57:08.64	2026-11-15 08:57:08.64
12	5	123	2000	10	2011-03-14		2026-11-15 08:57:08.641	2026-11-15 08:57:08.641
13	45	12	36	12	2026-11-24		2026-11-24 15:57:46.907	2026-11-24 15:57:46.907
14	45	15	124	12	2026-11-24		2026-11-24 16:02:25.191	2026-11-24 16:02:25.191
15	43	22	3000	0	2026-11-24		2026-11-24 16:03:47.329	2026-11-24 16:03:47.329
16	43	156	27000	0	2026-11-24		2026-11-24 16:04:04.585	2026-11-24 16:04:04.585
17	43	63	100	0	2026-11-24		2026-11-24 16:04:38.6	2026-11-24 16:04:38.6
18	43	20	300	0	2026-11-24		2026-11-24 16:05:21.277	2026-11-24 16:05:21.277
19	43	\N	30000	0	2026-11-24		2026-11-24 16:05:40.773	2026-11-24 16:05:40.773
20	45	52	10000	25	2026-11-25		2026-11-25 08:54:08.597	2026-11-25 08:54:08.597
\.


--
-- Data for Name: sheet_moves; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sheet_moves (id, "sheetId", "cardId", reason, delta, balance, note, "createdAt") FROM stdin;
1	1	1	CARD_CONSUME	-675	325	بطاقة البذر المرجعية	2026-11-15 08:57:01.69
2	2	45	CARD_CONSUME	-362	238	حفظ بطاقة	2026-11-23 13:06:26.68
\.


--
-- Data for Name: sheets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sheets (id, "traderId", "stockId", "classId", doc_number, gramage, code, width, length, source, price, "priceByWeight", "purchaseDate", quantity, "originalQty", "displayOrder", "createdAt", "updatedAt") FROM stdin;
3	1	1	3	\N	275	C-275	95.00	73.00	مستورد	1400.0000	f	\N	475	475	1	2026-11-15 08:57:01.665	2026-11-15 08:57:01.665
1	1	1	2	1	275	A-275	72.50	93.50	مستورد	1250.0000	f	2026-11-15	325	1000	1	2026-11-15 08:57:01.658	2026-11-15 08:57:01.687
5	2	3	4	0	200	17	50.00	70.00	فرنسي	37.0000	f	2010-02-05	1498	1498	2	2026-11-15 08:57:07.766	2026-11-15 08:57:07.766
6	2	3	4	\N	240	10	66.00	92.00		13200.0000	f	2010-02-05	600	600	3	2026-11-15 08:57:07.772	2026-11-15 08:57:07.772
7	2	3	4	\N	250	19	52.90	70.70	فرنسي	103048.0000	f	2010-02-05	4684	4684	4	2026-11-15 08:57:07.774	2026-11-15 08:57:07.774
8	2	3	4	\N	250	8	58.00	51.50		39600.0000	f	2010-02-05	67	67	5	2026-11-15 08:57:07.776	2026-11-15 08:57:07.776
9	2	3	4	\N	250	19	60.30	86.60	فرنسي	66902.0000	f	2010-02-05	3041	3041	6	2026-11-15 08:57:07.779	2026-11-15 08:57:07.779
10	2	3	4	\N	250	19	60.30	86.60	فرنسي	66902.0000	f	2010-02-05	3041	3041	7	2026-11-15 08:57:07.781	2026-11-15 08:57:07.781
11	2	3	4	\N	250	خ 2	61.00	93.50	فرنسي	44440.0000	f	2010-02-05	2020	2020	8	2026-11-15 08:57:07.784	2026-11-15 08:57:07.784
12	2	3	4	\N	250	خ 2	62.00	90.00	فرنسي	2583.0000	t	2010-02-05	450	450	9	2026-11-15 08:57:07.786	2026-11-15 08:57:07.786
13	2	3	4	\N	250	19	63.00	51.30	فرنسي	21771.0000	t	2010-02-05	6572	6572	10	2026-11-15 08:57:07.788	2026-11-15 08:57:07.788
14	2	3	4	\N	250	19	65.60	96.60	فرنسي	9758.0000	t	2010-02-05	1502	1502	11	2026-11-15 08:57:07.79	2026-11-15 08:57:07.79
15	2	3	4	\N	250	19	66.00	51.30	فرنسي	9430.0000	t	2010-02-05	2717	2717	12	2026-11-15 08:57:07.791	2026-11-15 08:57:07.791
16	2	3	4	\N	250	19	66.00	51.30	فرنسي	9430.0000	t	2010-02-05	2717	2717	13	2026-11-15 08:57:07.794	2026-11-15 08:57:07.794
17	2	3	4	\N	250	9	66.00	58.00		4715.0000	t	2010-02-05	1182	1182	14	2026-11-15 08:57:07.796	2026-11-15 08:57:07.796
18	2	3	4	\N	250	19	70.00	96.00	فرنسي	20705.0000	t	2010-02-05	3006	3006	15	2026-11-15 08:57:07.799	2026-11-15 08:57:07.799
19	2	3	4	0	250	8	70.00	100.00	إيطالي سيء	10045.0000	t	2010-02-05	703	703	16	2026-11-15 08:57:07.801	2026-11-15 08:57:07.801
20	2	3	4	\N	250	ط3	70.00	100.00		5043.0000	t	2010-02-05	690	690	17	2026-11-15 08:57:07.804	2026-11-15 08:57:07.804
21	2	3	4	\N	250	19	72.40	53.50	فرنسي	3772.0000	t	2010-02-05	950	950	18	2026-11-15 08:57:07.805	2026-11-15 08:57:07.805
22	2	3	4	\N	250	19	83.40	66.50	فرنسي	13571.0000	t	2010-02-05	2387	2387	19	2026-11-15 08:57:07.807	2026-11-15 08:57:07.807
23	2	3	4	\N	250	19	84.00	63.00	فرنسي	12013.0000	t	2010-02-05	2215	2215	20	2026-11-15 08:57:07.81	2026-11-15 08:57:07.81
24	2	3	4	\N	250	19	84.00	63.00	فرنسي	13038.0000	t	2010-02-05	2404	2404	21	2026-11-15 08:57:07.813	2026-11-15 08:57:07.813
25	2	3	4	\N	250	19	84.00	64.00	فرنسي	11849.0000	t	2010-02-05	2150	2150	22	2026-11-15 08:57:07.815	2026-11-15 08:57:07.815
26	2	3	4	\N	250	19	88.00	66.60	فرنسي	18860.0000	t	2010-02-05	3107	3107	23	2026-11-15 08:57:07.816	2026-11-15 08:57:07.816
27	2	3	4	\N	250	خ 2	90.10	62.30	فرنسي	8036.0000	t	2010-02-05	1400	1400	24	2026-11-15 08:57:07.818	2026-11-15 08:57:07.818
28	2	3	4	\N	250	خ 2	91.00	61.00	فرنسي	12915.0000	t	2010-02-05	2270	2270	25	2026-11-15 08:57:07.821	2026-11-15 08:57:07.821
29	2	3	4	\N	250	خ 2	91.50	61.50	فرنسي	16277.0000	t	2010-02-05	2822	2822	26	2026-11-15 08:57:07.822	2026-11-15 08:57:07.822
30	2	3	4	\N	250	خ 2	92.00	60.00	فرنسي	3403.0000	t	2010-02-05	600	600	27	2026-11-15 08:57:07.824	2026-11-15 08:57:07.824
31	2	3	4	\N	250	19	98.10	72.80	فرنسي	23575.0000	t	2010-02-05	3221	3221	28	2026-11-15 08:57:07.826	2026-11-15 08:57:07.826
32	2	3	4	\N	250	خ 2	99.00	60.00	فرنسي	10660.0000	t	2010-02-05	1750	1750	29	2026-11-15 08:57:07.83	2026-11-15 08:57:07.83
33	2	3	4	\N	250	خ 2	99.00	60.40	فرنسي	3977.0000	t	2010-02-05	650	650	30	2026-11-15 08:57:07.832	2026-11-15 08:57:07.832
34	2	3	4	\N	250	خ 2	99.20	64.50	هولندي	5248.0000	t	2010-02-05	800	800	31	2026-11-15 08:57:07.834	2026-11-15 08:57:07.834
35	2	3	4	\N	250	19	99.40	66.80	فرنسي	20172.0000	t	2010-02-05	2934	2934	32	2026-11-15 08:57:07.836	2026-11-15 08:57:07.836
36	2	3	4	\N	250	9	118.00	89.50		1722.0000	t	2010-02-05	160	160	33	2026-11-15 08:57:07.838	2026-11-15 08:57:07.838
37	2	3	4	\N	260	خ 1	70.00	94.00	أمريكي	14022.0000	t	2010-02-05	2000	2000	35	2026-11-15 08:57:07.84	2026-11-15 08:57:07.84
38	2	3	4	\N	275	14	32.00	70.00	فرنسي	1517.0000	t	2010-02-05	600	600	36	2026-11-15 08:57:07.842	2026-11-15 08:57:07.842
39	2	3	4	\N	275	ط3	60.00	44.00	فرنسي	1804.0000	t	2010-02-05	600	600	37	2026-11-15 08:57:07.845	2026-11-15 08:57:07.845
40	2	3	4	\N	275	9	60.50	89.80	فرنسي	6724.0000	t	2010-02-05	1100	1100	38	2026-11-15 08:57:07.847	2026-11-15 08:57:07.847
41	2	3	4	\N	275	9	62.00	82.00		5740.0000	t	2010-02-05	1000	1000	39	2026-11-15 08:57:07.849	2026-11-15 08:57:07.849
42	2	3	4	\N	275	8	63.80	51.60	فرنسي	18327.0000	t	2010-02-05	4937	4937	40	2026-11-15 08:57:07.85	2026-11-15 08:57:07.85
43	2	3	4	\N	275	14	63.90	103.10	فرنسي	4838.0000	t	2010-02-05	650	650	41	2026-11-15 08:57:07.853	2026-11-15 08:57:07.853
44	2	3	4	\N	275	7	69.50	94.10	فرنسي	20459.0000	t	2010-02-05	2719	2719	42	2026-11-15 08:57:07.854	2026-11-15 08:57:07.854
45	2	3	4	\N	275	14	70.00	83.00	فرنسي	10332.0000	t	2010-02-05	1577	1577	43	2026-11-15 08:57:07.856	2026-11-15 08:57:07.856
46	2	3	4	\N	275	خ 2	70.00	83.00	فرنسي	2952.0000	t	2010-02-05	450	450	44	2026-11-15 08:57:07.858	2026-11-15 08:57:07.858
47	2	3	4	\N	275	1//17	70.80	52.90	فرنسي	17958.0000	t	2010-02-05	4253	4253	45	2026-11-15 08:57:07.861	2026-11-15 08:57:07.861
49	2	3	4	\N	275	1//17	71.20	99.50	فرنسي	21976.0000	t	2010-02-05	2751	2751	46	2026-11-15 08:57:07.865	2026-11-15 08:57:07.865
50	2	3	4	\N	275	1//17	72.00	52.00	فرنسي	10783.0000	t	2010-02-05	2554	2554	47	2026-11-15 08:57:07.866	2026-11-15 08:57:07.866
51	2	3	4	\N	275	1//17	72.00	52.00	فرنسي	9881.0000	t	2010-02-05	2341	2341	48	2026-11-15 08:57:07.868	2026-11-15 08:57:07.868
52	2	3	4	\N	275	1//17	72.00	52.00	فرنسي	13653.0000	t	2010-02-05	3234	3234	49	2026-11-15 08:57:07.87	2026-11-15 08:57:07.87
54	2	3	4	\N	275	1//17	72.00	52.00	فرنسي	13899.0000	t	2010-02-05	3293	3293	50	2026-11-15 08:57:07.873	2026-11-15 08:57:07.873
55	2	3	4	\N	275	1//17	72.00	52.00	فرنسي	13940.0000	t	2010-02-05	3302	3302	51	2026-11-15 08:57:07.875	2026-11-15 08:57:07.875
56	2	3	4	\N	275	1//17	72.00	52.00	فرنسي	13694.0000	t	2010-02-05	3244	3244	52	2026-11-15 08:57:07.877	2026-11-15 08:57:07.877
57	2	3	4	\N	275	1//17	72.00	52.00	فرنسي	25461.0000	t	2010-02-05	6031	6031	53	2026-11-15 08:57:07.879	2026-11-15 08:57:07.879
58	2	3	4	\N	275	8	72.50	93.50	فرنسي/منتش سيء	15867.0000	t	2010-02-05	6279	6279	54	2026-11-15 08:57:07.881	2026-11-15 08:57:07.881
59	2	3	4	\N	275	8	72.50	93.50	فرنسي/منتش سيء	15498.0000	t	2010-02-05	1902	1902	55	2026-11-15 08:57:07.883	2026-11-15 08:57:07.883
60	2	3	4	\N	275	7	73.00	63.00	فرنسي	6232.0000	t	2010-02-05	1200	1200	56	2026-11-15 08:57:07.885	2026-11-15 08:57:07.885
61	2	3	4	\N	275	1//17	74.00	52.00	فرنسي	13243.0000	t	2010-02-05	3052	3052	57	2026-11-15 08:57:07.887	2026-11-15 08:57:07.887
62	2	3	4	\N	275	1//17	74.00	52.00	فرنسي	13038.0000	t	2010-02-05	3005	3005	58	2026-11-15 08:57:07.888	2026-11-15 08:57:07.888
63	2	3	4	\N	275	6	81.50	62.00	فرنسي	169412.0000	t	2010-02-05	29734	29734	59	2026-11-15 08:57:07.89	2026-11-15 08:57:07.89
2	1	1	2	\N	275	B-275	71.00	91.00	محلي	9.5000	t	\N	238	600	2	2026-11-15 08:57:01.665	2026-11-23 13:06:26.667
64	2	3	4	\N	275	7	83.00	63.00	فرنسي	8815.0000	t	2010-02-05	1495	1495	60	2026-11-15 08:57:07.893	2026-11-15 08:57:07.893
65	2	3	4	\N	275	7	83.00	63.00	فرنسي	12546.0000	t	2010-02-05	2128	2128	61	2026-11-15 08:57:07.895	2026-11-15 08:57:07.895
66	2	3	4	\N	275	14	83.00	63.00	فرنسي	12464.0000	t	2010-02-05	2114	2114	62	2026-11-15 08:57:07.897	2026-11-15 08:57:07.897
67	2	3	4	\N	275	7	84.00	63.00	فرنسي	9143.0000	t	2010-02-05	1532	1532	63	2026-11-15 08:57:07.899	2026-11-15 08:57:07.899
68	2	3	4	\N	275	14	84.00	69.00	فرنسي	4920.0000	t	2010-02-05	750	750	64	2026-11-15 08:57:07.901	2026-11-15 08:57:07.901
69	2	3	4	\N	275	14	85.00	71.00	فرنسي	9102.0000	t	2010-02-05	1338	1338	65	2026-11-15 08:57:07.903	2026-11-15 08:57:07.903
70	2	3	4	\N	275	7	86.00	61.00	فرنسي	12259.0000	t	2010-02-05	2073	2073	66	2026-11-15 08:57:07.904	2026-11-15 08:57:07.904
71	2	3	4	\N	275	7	86.00	61.00	فرنسي	19639.0000	t	2010-02-05	3320	3320	67	2026-11-15 08:57:07.906	2026-11-15 08:57:07.906
72	2	3	4	\N	275	14	88.00	59.30	فرنسي	14432.0000	t	2010-02-05	2453	2453	68	2026-11-15 08:57:07.908	2026-11-15 08:57:07.908
73	2	3	4	\N	275	14	88.00	59.30	فرنسي	13940.0000	t	2010-02-05	2369	2369	69	2026-11-15 08:57:07.91	2026-11-15 08:57:07.91
74	2	3	4	\N	275	14	88.00	59.30	فرنسي	14842.0000	t	2010-02-05	2523	2523	70	2026-11-15 08:57:07.913	2026-11-15 08:57:07.913
75	2	3	4	\N	275	7	89.80	60.50	فرنسي	18409.0000	t	2010-02-05	3005	3005	71	2026-11-15 08:57:07.914	2026-11-15 08:57:07.914
76	2	3	4	\N	275	7	89.80	60.50	فرنسي	8528.0000	t	2010-02-05	1392	1392	72	2026-11-15 08:57:07.917	2026-11-15 08:57:07.917
77	2	3	4	\N	275	7	89.80	60.50	فرنسي	8405.0000	t	2010-02-05	1372	1372	73	2026-11-15 08:57:07.918	2026-11-15 08:57:07.918
78	2	3	4	\N	275	7	89.80	60.50	فرنسي	8241.0000	t	2010-02-05	1345	1345	74	2026-11-15 08:57:07.921	2026-11-15 08:57:07.921
79	2	3	4	\N	275	7	91.00	62.00	فرنسي	18573.0000	t	2010-02-05	2920	2920	75	2026-11-15 08:57:07.922	2026-11-15 08:57:07.922
80	2	3	4	\N	275	14	91.00	62.00	فرنسي	13981.0000	t	2010-02-05	2200	2200	76	2026-11-15 08:57:07.924	2026-11-15 08:57:07.924
81	2	3	4	\N	275	1//17	95.00	73.00	فرنسي	20377.0000	t	2010-02-05	2074	2074	77	2026-11-15 08:57:07.926	2026-11-15 08:57:07.926
82	2	3	4	\N	275	19	96.00	61.00	فرنسي	12300.0000	t	2010-02-05	1863	1863	78	2026-11-15 08:57:07.929	2026-11-15 08:57:07.929
83	2	3	4	\N	275	14	96.30	62.60	فرنسي	16072.0000	t	2010-02-05	2365	2365	79	2026-11-15 08:57:07.931	2026-11-15 08:57:07.931
84	2	3	4	\N	275	خ 2	97.60	63.20	فرنسي	5576.0000	t	2010-02-05	575	575	80	2026-11-15 08:57:07.934	2026-11-15 08:57:07.934
85	2	3	4	\N	275	1//17	101.40	72.00	فرنسي	13038.0000	t	2010-02-05	1584	1584	81	2026-11-15 08:57:07.937	2026-11-15 08:57:07.937
86	2	3	4	\N	275	1//17	101.40	72.00	فرنسي	14965.0000	t	2010-02-05	1818	1818	82	2026-11-15 08:57:07.939	2026-11-15 08:57:07.939
87	2	3	4	\N	275	1//17	101.40	72.00	فرنسي	13284.0000	t	2010-02-05	1614	1614	83	2026-11-15 08:57:07.941	2026-11-15 08:57:07.941
88	2	3	4	\N	275	9	114.50	79.50	فرنسي	27716.0000	t	2010-02-05	2700	2700	84	2026-11-15 08:57:07.943	2026-11-15 08:57:07.943
89	2	3	4	\N	275	9	114.50	79.50	فرنسي	32185.0000	t	2010-02-05	3135	3135	85	2026-11-15 08:57:07.945	2026-11-15 08:57:07.945
90	2	3	4	\N	275	9	114.50	79.50	فرنسي	30996.0000	t	2010-02-05	3020	3020	86	2026-11-15 08:57:07.947	2026-11-15 08:57:07.947
91	2	3	4	\N	275	9	114.50	79.50		31652.0000	t	2010-02-05	3084	3084	87	2026-11-15 08:57:07.949	2026-11-15 08:57:07.949
92	2	3	4	\N	275	9	114.50	79.50	فرنسي	14350.0000	t	2010-02-05	1400	1400	88	2026-11-15 08:57:07.951	2026-11-15 08:57:07.951
93	2	3	4	\N	290	8	43.00	99.00		1025.0000	t	2010-02-05	200	200	89	2026-11-15 08:57:07.953	2026-11-15 08:57:07.953
94	2	3	4	\N	300	14	21.50	70.00	فرنسي	3895.0000	t	2010-02-05	2100	2100	90	2026-11-15 08:57:07.955	2026-11-15 08:57:07.955
95	2	3	4	\N	300	8	45.00	64.00	SBS	3362.0000	t	2010-02-05	950	950	91	2026-11-15 08:57:07.958	2026-11-15 08:57:07.958
96	2	3	4	\N	300	7	51.00	35.00	فرنسي	2214.0000	t	2010-02-05	369	369	92	2026-11-15 08:57:07.96	2026-11-15 08:57:07.96
97	2	3	4	\N	300	5	59.50	84.00	فرنسي	10988.0000	t	2010-02-05	1500	1500	93	2026-11-15 08:57:07.962	2026-11-15 08:57:07.962
98	2	3	4	\N	300	5	59.50	84.00	فرنسي	10947.0000	t	2010-02-05	1781	1781	94	2026-11-15 08:57:07.964	2026-11-15 08:57:07.964
99	2	3	4	\N	300	13	59.70	99.40	فرنسي	16400.0000	t	2010-02-05	2247	2247	95	2026-11-15 08:57:07.967	2026-11-15 08:57:07.967
100	2	3	4	\N	300	5	64.00	77.60	فرنسي	12915.0000	t	2010-02-05	2083	2083	96	2026-11-15 08:57:07.968	2026-11-15 08:57:07.968
101	2	3	4	\N	300	5	64.00	77.60	فرنسي	12915.0000	t	2010-02-05	2114	2114	97	2026-11-15 08:57:07.971	2026-11-15 08:57:07.971
102	2	3	4	\N	300	5	66.50	80.00	فرنسي	8815.0000	t	2010-02-05	1352	1352	98	2026-11-15 08:57:07.973	2026-11-15 08:57:07.973
103	2	3	4	\N	300	5	68.00	92.50	فرنسي	3485.0000	t	2010-02-05	450	450	99	2026-11-15 08:57:07.976	2026-11-15 08:57:07.976
104	2	3	4	\N	300	8	70.00	100.00		5166.0000	t	2010-02-05	600	600	100	2026-11-15 08:57:07.978	2026-11-15 08:57:07.978
105	2	3	4	\N	300	5	70.30	79.70	فرنسي	15211.0000	t	2010-02-05	2207	2207	101	2026-11-15 08:57:07.98	2026-11-15 08:57:07.98
106	2	3	4	\N	300	5	72.00	80.00	فرنسي	8487.0000	t	2010-02-05	1200	1200	102	2026-11-15 08:57:07.981	2026-11-15 08:57:07.981
107	2	3	4	\N	300	5	72.00	96.50	فرنسي	14104.0000	t	2010-02-05	1650	1650	103	2026-11-15 08:57:07.983	2026-11-15 08:57:07.983
108	2	3	4	\N	300	5	72.40	90.40	فرنسي	13284.0000	t	2010-02-05	1650	1650	104	2026-11-15 08:57:07.985	2026-11-15 08:57:07.985
109	2	3	4	\N	300	5	79.00	55.50	فرنسي	5412.0000	t	2010-02-05	1000	1000	105	2026-11-15 08:57:07.987	2026-11-15 08:57:07.987
111	2	3	4	\N	300	13	86.50	61.50	فرنسي	11726.0000	t	2010-02-05	1792	1792	106	2026-11-15 08:57:07.992	2026-11-15 08:57:07.992
112	2	3	4	\N	300	13	87.00	63.00	فرنسي	11685.0000	t	2010-02-05	1733	1733	107	2026-11-15 08:57:07.993	2026-11-15 08:57:07.993
113	2	3	4	\N	300	13	87.00	63.00	فرنسي	11726.0000	t	2010-02-05	1739	1739	108	2026-11-15 08:57:07.995	2026-11-15 08:57:07.995
114	2	3	4	\N	300	13	87.00	63.00	فرنسي	11193.0000	t	2010-02-05	1660	1660	109	2026-11-15 08:57:07.997	2026-11-15 08:57:07.997
115	2	3	4	\N	300	13	87.00	63.00	فرنسي	7421.0000	t	2010-02-05	1101	1101	110	2026-11-15 08:57:07.998	2026-11-15 08:57:07.998
116	2	3	4	\N	300	13	87.00	63.00	فرنسي	11111.0000	t	2010-02-05	1648	1648	111	2026-11-15 08:57:08	2026-11-15 08:57:08
117	2	3	4	\N	300	13	88.00	62.00	فرنسي	15703.0000	t	2010-02-05	2340	2340	112	2026-11-15 08:57:08.002	2026-11-15 08:57:08.002
118	2	3	4	\N	300	13	88.00	62.00	فرنسي	7380.0000	t	2010-02-05	1100	1100	113	2026-11-15 08:57:08.004	2026-11-15 08:57:08.004
119	2	3	4	\N	300	13	89.50	68.00	فرنسي	20910.0000	t	2010-02-05	2793	2793	114	2026-11-15 08:57:08.006	2026-11-15 08:57:08.006
120	2	3	4	\N	300	13	89.80	66.50	فرنسي	21648.0000	t	2010-02-05	2947	2947	115	2026-11-15 08:57:08.008	2026-11-15 08:57:08.008
121	2	3	4	\N	300	13	89.80	66.50	فرنسي	1230.0000	t	2010-02-05	165	165	116	2026-11-15 08:57:08.01	2026-11-15 08:57:08.01
122	2	3	4	\N	300	5	99.40	59.70	فرنسي	8405.0000	t	2010-02-05	1150	1150	117	2026-11-15 08:57:08.012	2026-11-15 08:57:08.012
123	2	3	4	\N	300	ج س	100.00	62.00	بولوني	200203.0000	t	2010-02-05	26250	26250	118	2026-11-15 08:57:08.014	2026-11-15 08:57:08.014
124	2	3	4	\N	300	14	112.50	96.00	فرنسي	26486.0000	t	2010-02-05	1294	1294	119	2026-11-15 08:57:08.016	2026-11-15 08:57:08.016
125	2	3	4	\N	315	10	66.00	102.00	ألماني	118244.0000	t	2010-02-05	13600	13600	120	2026-11-15 08:57:08.018	2026-11-15 08:57:08.018
126	2	3	4	\N	325	17	19.00	53.50	فرنسي	943.0000	t	2010-02-05	700	700	121	2026-11-15 08:57:08.02	2026-11-15 08:57:08.02
127	2	3	4	\N	325	11	50.00	80.00	فرنسي	23329.0000	t	2010-02-05	4377	4377	122	2026-11-15 08:57:08.022	2026-11-15 08:57:08.022
128	2	3	4	\N	325	ص	52.00	72.00	فرنسي	11849.0000	t	2010-02-05	2375	2375	123	2026-11-15 08:57:08.024	2026-11-15 08:57:08.024
129	2	3	4	\N	325	خ 2	52.00	72.00	فرنسي	14104.0000	t	2010-02-05	2827	2827	124	2026-11-15 08:57:08.027	2026-11-15 08:57:08.027
130	2	3	4	\N	325	13	61.50	101.50	فرنسي	21730.0000	t	2010-02-05	2612	2612	125	2026-11-15 08:57:08.029	2026-11-15 08:57:08.029
131	2	3	4	\N	325	18	64.00	46.00	فرنسي	100409.0000	t	2010-02-05	25600	25600	126	2026-11-15 08:57:08.031	2026-11-15 08:57:08.031
132	2	3	4	\N	325	18	64.00	46.00	فرنسي	9799.0000	t	2010-02-05	2500	2500	127	2026-11-15 08:57:08.032	2026-11-15 08:57:08.032
133	2	3	4	\N	325	18	64.00	46.00	فرنسي	10701.0000	t	2010-02-05	2728	2728	128	2026-11-15 08:57:08.034	2026-11-15 08:57:08.034
134	2	3	4	\N	325	18	64.00	46.00	فرنسي	10947.0000	t	2010-02-05	2791	2791	129	2026-11-15 08:57:08.037	2026-11-15 08:57:08.037
135	2	3	4	\N	325	18	64.00	46.00	فرنسي	10824.0000	t	2010-02-05	2759	2759	130	2026-11-15 08:57:08.038	2026-11-15 08:57:08.038
136	2	3	4	\N	325	18	64.00	46.00	فرنسي	10988.0000	t	2010-02-05	2801	2801	131	2026-11-15 08:57:08.04	2026-11-15 08:57:08.04
137	2	3	4	\N	325	18	64.00	46.00	فرنسي	10906.0000	t	2010-02-05	2780	2780	132	2026-11-15 08:57:08.042	2026-11-15 08:57:08.042
138	2	3	4	\N	325	18	64.00	46.00	فرنسي	10250.0000	t	2010-02-05	2613	2613	133	2026-11-15 08:57:08.044	2026-11-15 08:57:08.044
139	2	3	4	\N	325	18	64.00	46.00	فرنسي	10824.0000	t	2010-02-05	2759	2759	134	2026-11-15 08:57:08.046	2026-11-15 08:57:08.046
140	2	3	4	\N	325	18	64.00	46.00	فرنسي	11029.0000	t	2010-02-05	2811	2811	135	2026-11-15 08:57:08.047	2026-11-15 08:57:08.047
141	2	3	4	\N	325	9	64.00	96.00	كروموباك	5740.0000	t	2010-02-05	700	700	136	2026-11-15 08:57:08.049	2026-11-15 08:57:08.049
142	2	3	4	\N	325	9	64.00	96.00	كروموباك	18819.0000	t	2010-02-05	2300	2300	137	2026-11-15 08:57:08.051	2026-11-15 08:57:08.051
143	2	3	4	\N	325	خ 1	64.00	99.00	فرنسي	19762.0000	t	2010-02-05	2341	2341	138	2026-11-15 08:57:08.053	2026-11-15 08:57:08.053
144	2	3	4	\N	325	12	69.60	97.20	فرنسي	16974.0000	t	2010-02-05	1883	1883	139	2026-11-15 08:57:08.055	2026-11-15 08:57:08.055
145	2	3	4	\N	325	10	71.00	101.00	هولندي	28536.0000	t	2010-02-05	2986	2986	140	2026-11-15 08:57:08.056	2026-11-15 08:57:08.056
146	2	3	4	\N	325	10	71.00	101.00	هولندي	28577.0000	t	2010-02-05	2991	2991	141	2026-11-15 08:57:08.058	2026-11-15 08:57:08.058
147	2	3	4	\N	325	10	71.00	101.00	هولندي	28782.0000	t	2010-02-05	3105	3105	142	2026-11-15 08:57:08.06	2026-11-15 08:57:08.06
148	2	3	4	\N	325	10	71.00	101.00	هولندي	18163.0000	t	2010-02-05	1900	1900	143	2026-11-15 08:57:08.062	2026-11-15 08:57:08.062
149	2	3	4	\N	325	11	72.00	54.00		6355.0000	t	2010-02-05	1246	1246	144	2026-11-15 08:57:08.063	2026-11-15 08:57:08.063
150	2	3	4	\N	325	11	72.00	54.00	فرنسي	13940.0000	t	2010-02-05	2691	2691	145	2026-11-15 08:57:08.065	2026-11-15 08:57:08.065
151	2	3	4	\N	325	11	72.00	54.00	فرنسي	13776.0000	t	2010-02-05	2659	2659	146	2026-11-15 08:57:08.067	2026-11-15 08:57:08.067
152	2	3	4	\N	325	11	72.00	54.00	فرنسي	14596.0000	t	2010-02-05	2817	2817	147	2026-11-15 08:57:08.069	2026-11-15 08:57:08.069
153	2	3	4	\N	325	13	72.00	95.00	فرنسي	17302.0000	t	2010-02-05	1900	1900	148	2026-11-15 08:57:08.07	2026-11-15 08:57:08.07
154	2	3	4	\N	325	12	72.00	102.00	فرنسي	17302.0000	t	2010-02-05	1768	1768	149	2026-11-15 08:57:08.072	2026-11-15 08:57:08.072
155	2	3	4	\N	325	خ 1	72.00	104.00	أوربي	8979.0000	t	2010-02-05	900	900	150	2026-11-15 08:57:08.074	2026-11-15 08:57:08.074
156	2	3	4	\N	325	11	76.50	52.50	فرنسي	12259.0000	t	2010-02-05	2291	2291	151	2026-11-15 08:57:08.076	2026-11-15 08:57:08.076
157	2	3	4	\N	325	خ 3	78.00	51.00	فرنسي	14350.0000	t	2010-02-05	2707	2707	152	2026-11-15 08:57:08.078	2026-11-15 08:57:08.078
158	2	3	4	\N	325	خ 3	78.00	51.00	فرنسي	14227.0000	t	2010-02-05	2684	2684	153	2026-11-15 08:57:08.079	2026-11-15 08:57:08.079
159	2	3	4	\N	325	خ 3	78.00	51.00	فرنسي	13243.0000	t	2010-02-05	2498	2498	154	2026-11-15 08:57:08.081	2026-11-15 08:57:08.081
160	2	3	4	\N	325	خ 3	78.00	51.00	فرنسي	13038.0000	t	2010-02-05	2460	2460	155	2026-11-15 08:57:08.083	2026-11-15 08:57:08.083
161	2	3	4	\N	325	خ 3	78.00	51.00	فرنسي	13981.0000	t	2010-02-05	2638	2638	156	2026-11-15 08:57:08.085	2026-11-15 08:57:08.085
162	2	3	4	\N	325	خ 3	78.00	51.00	فرنسي	13817.0000	t	2010-02-05	2607	2607	157	2026-11-15 08:57:08.087	2026-11-15 08:57:08.087
163	2	3	4	\N	325	خ 3	78.00	51.00	فرنسي	13981.0000	t	2010-02-05	2638	2638	158	2026-11-15 08:57:08.089	2026-11-15 08:57:08.089
164	2	3	4	\N	325	خ 3	78.00	51.00	فرنسي	14473.0000	t	2010-02-05	2730	2730	159	2026-11-15 08:57:08.091	2026-11-15 08:57:08.091
165	2	3	4	\N	325	خ 3	79.00	54.00	فرنسي	9635.0000	t	2010-02-05	1695	1695	160	2026-11-15 08:57:08.092	2026-11-15 08:57:08.092
166	2	3	4	\N	325	خ 3	79.00	54.00	فرنسي	13653.0000	t	2010-02-05	2402	2402	161	2026-11-15 08:57:08.094	2026-11-15 08:57:08.094
167	2	3	4	\N	325	خ 3	79.00	54.00	فرنسي	11029.0000	t	2010-02-05	1940	1940	162	2026-11-15 08:57:08.096	2026-11-15 08:57:08.096
168	2	3	4	\N	325	خ 3	79.00	54.00	فرنسي	5699.0000	t	2010-02-05	1000	1000	163	2026-11-15 08:57:08.099	2026-11-15 08:57:08.099
169	2	3	4	\N	325	خ 2	79.00	54.00	فرنسي	9594.0000	t	2010-02-05	1688	1688	164	2026-11-15 08:57:08.1	2026-11-15 08:57:08.1
170	2	3	4	\N	325	12	82.90	62.10	فرنسي	18368.0000	t	2010-02-05	2678	2678	165	2026-11-15 08:57:08.102	2026-11-15 08:57:08.102
171	2	3	4	\N	325	12	82.90	62.10	فرنسي	17712.0000	t	2010-02-05	2582	2582	166	2026-11-15 08:57:08.104	2026-11-15 08:57:08.104
172	2	3	4	\N	325	12	82.90	62.10	فرنسي	17589.0000	t	2010-02-05	2564	2564	167	2026-11-15 08:57:08.106	2026-11-15 08:57:08.106
173	2	3	4	\N	325	12	82.90	62.10	فرنسي	17548.0000	t	2010-02-05	2558	2558	168	2026-11-15 08:57:08.107	2026-11-15 08:57:08.107
174	2	3	4	\N	325	12	82.90	62.10	فرنسي	10988.0000	t	2010-02-05	1600	1600	169	2026-11-15 08:57:08.109	2026-11-15 08:57:08.109
175	2	3	4	\N	325	11	88.00	66.00	فرنسي	14678.0000	t	2010-02-05	1888	1888	170	2026-11-15 08:57:08.111	2026-11-15 08:57:08.111
176	2	3	4	\N	325	11	89.80	70.70		14678.0000	t	2010-02-05	1735	1735	171	2026-11-15 08:57:08.114	2026-11-15 08:57:08.114
177	2	3	4	\N	325	11	89.80	70.70	فرنسي	15375.0000	t	2010-02-05	1779	1779	172	2026-11-15 08:57:08.116	2026-11-15 08:57:08.116
178	2	3	4	\N	325	14	93.00	50.50	فرنسي	32103.0000	t	2010-02-05	5130	5130	173	2026-11-15 08:57:08.118	2026-11-15 08:57:08.118
179	2	3	4	\N	325	12	94.10	70.50	فرنسي	10619.0000	t	2010-02-05	1200	1200	174	2026-11-15 08:57:08.12	2026-11-15 08:57:08.12
180	2	3	4	\N	325	13	94.80	70.50	فرنسي	24272.0000	t	2010-02-05	2725	2725	175	2026-11-15 08:57:08.121	2026-11-15 08:57:08.121
181	2	3	4	\N	325	12	96.70	60.40	فرنسي	9758.0000	t	2010-02-05	1254	1254	176	2026-11-15 08:57:08.123	2026-11-15 08:57:08.123
182	2	3	4	\N	325	12	96.70	60.40	فرنسي	9840.0000	t	2010-02-05	1264	1264	177	2026-11-15 08:57:08.125	2026-11-15 08:57:08.125
183	2	3	4	\N	325	13	96.70	60.40	فرنسي	15580.0000	t	2010-02-05	2000	2000	178	2026-11-15 08:57:08.127	2026-11-15 08:57:08.127
184	2	3	4	\N	325	خ 2	96.70	60.40	فرنسي	1763.0000	t	2010-02-05	225	225	179	2026-11-15 08:57:08.129	2026-11-15 08:57:08.129
185	2	3	4	\N	325	12	98.00	69.30	فرنسي	21279.0000	t	2010-02-05	2351	2351	180	2026-11-15 08:57:08.13	2026-11-15 08:57:08.13
186	2	3	4	\N	325	11	102.00	61.00	فرنسي	14473.0000	t	2010-02-05	1740	1740	181	2026-11-15 08:57:08.132	2026-11-15 08:57:08.132
187	2	3	4	\N	325	11	102.00	61.00	فرنسي	17630.0000	t	2010-02-05	2120	2120	182	2026-11-15 08:57:08.134	2026-11-15 08:57:08.134
188	2	3	4	\N	325	11	102.00	61.00		12505.0000	t	2010-02-05	1499	1499	183	2026-11-15 08:57:08.136	2026-11-15 08:57:08.136
189	2	3	4	\N	325	13	102.00	61.00	فرنسي	14473.0000	t	2010-02-05	1746	1746	184	2026-11-15 08:57:08.138	2026-11-15 08:57:08.138
190	2	3	4	\N	325	12	102.00	72.00	فرنسي	17261.0000	t	2010-02-05	1764	1764	185	2026-11-15 08:57:08.139	2026-11-15 08:57:08.139
191	2	3	4	\N	325	12	102.00	72.00	فرنسي	11603.0000	t	2010-02-05	1186	1186	186	2026-11-15 08:57:08.141	2026-11-15 08:57:08.141
192	2	3	4	\N	350	ط3	47.00	32.50	فرنسي	5248.0000	t	2010-02-05	2400	2400	187	2026-11-15 08:57:08.143	2026-11-15 08:57:08.143
193	2	3	4	\N	350	خ 2	49.50	91.70	فرنسي	6191.0000	t	2010-02-05	950	950	188	2026-11-15 08:57:08.145	2026-11-15 08:57:08.145
194	2	3	4	\N	350	11	55.00	91.00		8241.0000	t	2010-02-05	1150	1150	189	2026-11-15 08:57:08.147	2026-11-15 08:57:08.147
195	2	3	4	\N	350	خ 1	56.00	69.00	فرنسي	1681.0000	t	2010-02-05	300	300	190	2026-11-15 08:57:08.148	2026-11-15 08:57:08.148
196	2	3	4	\N	350	ط3	60.00	43.00	بولوني	1681.0000	t	2010-02-05	450	450	191	2026-11-15 08:57:08.15	2026-11-15 08:57:08.15
197	2	3	4	\N	350	17	63.10	91.40	فرنسي	19844.0000	t	2010-02-05	2400	2400	192	2026-11-15 08:57:08.152	2026-11-15 08:57:08.152
198	2	3	4	\N	350	17	63.50	98.00	فرنسي	20418.0000	t	2010-02-05	2286	2286	193	2026-11-15 08:57:08.154	2026-11-15 08:57:08.154
199	2	3	4	\N	350	17	63.50	98.00	فرنسي	9840.0000	t	2010-02-05	1100	1100	194	2026-11-15 08:57:08.156	2026-11-15 08:57:08.156
200	2	3	4	\N	350	17	68.50	75.00	أمريكي	5535.0000	t	2010-02-05	750	750	195	2026-11-15 08:57:08.157	2026-11-15 08:57:08.157
201	2	3	4	\N	350	خ 1	70.00	66.60	فرنسي	2337.0000	t	2010-02-05	350	350	196	2026-11-15 08:57:08.16	2026-11-15 08:57:08.16
202	2	3	4	\N	350	خ 1	70.00	97.00	أوربي	1968.0000	t	2010-02-05	200	200	197	2026-11-15 08:57:08.161	2026-11-15 08:57:08.161
203	2	3	4	\N	350	خ 2	70.50	93.00	فرنسي	4715.0000	t	2010-02-05	500	500	198	2026-11-15 08:57:08.163	2026-11-15 08:57:08.163
204	2	3	4	\N	350	11	75.50	59.00	فرنسي	7667.0000	t	2010-02-05	1200	1200	199	2026-11-15 08:57:08.165	2026-11-15 08:57:08.165
205	2	3	4	\N	350	ص	76.00	100.00	فرنسي	134152.0000	t	2010-02-05	12300	12300	200	2026-11-15 08:57:08.167	2026-11-15 08:57:08.167
206	2	3	4	\N	350	11	88.00	71.00	فرنسي	12505.0000	t	2010-02-05	1371	1371	201	2026-11-15 08:57:08.168	2026-11-15 08:57:08.168
207	2	3	4	\N	350	11	88.00	71.00	فرنسي	25010.0000	t	2010-02-05	2789	2789	202	2026-11-15 08:57:08.17	2026-11-15 08:57:08.17
208	2	3	4	\N	350	17	91.00	61.00	فرنسي	5986.0000	t	2010-02-05	750	750	203	2026-11-15 08:57:08.172	2026-11-15 08:57:08.172
209	2	3	4	\N	350	17	95.00	68.00	فرنسي	18532.0000	t	2010-02-05	2000	2000	204	2026-11-15 08:57:08.174	2026-11-15 08:57:08.174
210	2	3	4	\N	350	17	99.30	64.50	فرنسي	6888.0000	t	2010-02-05	750	750	205	2026-11-15 08:57:08.175	2026-11-15 08:57:08.175
211	2	3	4	\N	350	11	125.00	87.00	فرنسي	17384.0000	t	2010-02-05	2122	2122	206	2026-11-15 08:57:08.178	2026-11-15 08:57:08.178
212	2	3	4	\N	385	8	106.00	91.00		3813.0000	t	2010-02-05	250	250	207	2026-11-15 08:57:08.179	2026-11-15 08:57:08.179
213	2	3	4	\N	420	خ 1	71.00	101.00	أوربي	2788.0000	t	2010-02-05	225	225	208	2026-11-15 08:57:08.181	2026-11-15 08:57:08.181
214	2	3	4	12	12	12	112.00	12.00	12	12.2000	f	2010-02-13	69444	69444	1	2026-11-15 08:57:08.183	2026-11-15 08:57:08.183
215	2	3	4	22	250	12	34.00	33.00	12	221.0000	f	2010-02-13	1212	1212	34	2026-11-15 08:57:08.184	2026-11-15 08:57:08.184
248	2	3	5	11	90	111	2.00	12.00	lll	30.0000	t	2010-03-06	462963	462963	1	2026-11-15 08:57:08.249	2026-11-15 08:57:08.249
4	1	1	1	\N	300	D-300	70.00	100.00	محلي	1600.0000	f	\N	1	50	0	2026-11-15 08:57:01.665	2026-11-24 16:10:03.887
48	2	3	4	\N	275	1//17	71.00	91.00	فرنسي	1476.0000	t	2010-02-05	0	0	0	2026-11-15 08:57:07.863	2026-11-24 16:10:03.887
53	2	3	4	0	275	1//17	72.00	52.00	فرنسي	13735.0000	t	2010-02-05	-1820	10000	0	2026-11-15 08:57:07.871	2026-11-24 16:10:03.887
216	2	3	5	0	245	خ 2	67.00	90.00	سويدي/آلي	49.0000	t	2010-02-13	49	0	2	2026-11-15 08:57:08.186	2026-11-15 08:57:08.186
217	2	3	5	\N	250	ج ي	63.00	100.00	بولوني/ألي	49.0000	t	2010-02-13	15800	15800	3	2026-11-15 08:57:08.188	2026-11-15 08:57:08.188
218	2	3	5	\N	250	20	67.00	90.00	بولوني/ألي	49.0000	t	2010-02-13	40000	40000	4	2026-11-15 08:57:08.19	2026-11-15 08:57:08.19
219	2	3	5	\N	250	ج ي	70.00	100.00	بولوني/ألي	49.0000	t	2010-02-13	19790	19790	5	2026-11-15 08:57:08.192	2026-11-15 08:57:08.192
220	2	3	5	0	270	25	65.00	89.00	بولوني/ألي	49.0000	t	2010-02-13	40142	40142	6	2026-11-15 08:57:08.194	2026-11-15 08:57:08.194
221	2	3	5	\N	270	14	100.00	64.00	سويدي/آلي	49.0000	t	2010-02-13	2900	2900	7	2026-11-15 08:57:08.195	2026-11-15 08:57:08.195
222	2	3	5	\N	275	23	65.00	84.00	بولوني/ألي	49.0000	t	2010-02-13	11400	11400	8	2026-11-15 08:57:08.197	2026-11-15 08:57:08.197
223	2	3	5	\N	275	24	65.00	89.00	بولوني/ألي	49.0000	t	2010-02-13	32000	32000	9	2026-11-15 08:57:08.199	2026-11-15 08:57:08.199
224	2	3	5	\N	295	9	70.00	100.00	سويدي/آلي	49.0000	t	2010-02-13	1500	1500	10	2026-11-15 08:57:08.2	2026-11-15 08:57:08.2
225	2	3	5	\N	300	11	70.00	100.00	بولوني ألي	49.0000	t	2010-02-13	1200	1200	11	2026-11-15 08:57:08.202	2026-11-15 08:57:08.202
226	2	3	5	\N	300	11	70.00	100.00	بولوني ألي	49.0000	t	2010-02-13	1800	1800	12	2026-11-15 08:57:08.204	2026-11-15 08:57:08.204
227	2	3	5	\N	300	11	70.00	100.00	بولوني ألي	49.0000	t	2010-02-13	1800	1800	13	2026-11-15 08:57:08.206	2026-11-15 08:57:08.206
228	2	3	5	\N	300	11	70.00	100.00	بولوني ألي	49.0000	t	2010-02-13	1800	1800	14	2026-11-15 08:57:08.208	2026-11-15 08:57:08.208
229	2	3	5	\N	300	11	70.00	100.00	بولوني ألي	49.0000	t	2010-02-13	1800	1800	15	2026-11-15 08:57:08.21	2026-11-15 08:57:08.21
230	2	3	5	\N	300	11	70.00	100.00	بولوني ألي	49.0000	t	2010-02-13	1800	1800	16	2026-11-15 08:57:08.211	2026-11-15 08:57:08.211
231	2	3	5	\N	300	خ 1	70.00	100.00	بولوني/ألي	49.0000	t	2010-02-13	5400	5400	17	2026-11-15 08:57:08.213	2026-11-15 08:57:08.213
232	2	3	5	\N	345	خ 1	60.00	86.00	سويدي/آلي	49.0000	t	2010-02-13	675	675	18	2026-11-15 08:57:08.215	2026-11-15 08:57:08.215
233	2	3	5	\N	350	22	60.00	86.00	بولوني/ألي	49.0000	t	2010-02-13	12000	12000	19	2026-11-15 08:57:08.216	2026-11-15 08:57:08.216
234	2	3	5	\N	350	23	60.00	86.00	بولوني/ألي	49.0000	t	2010-02-13	12000	12000	20	2026-11-15 08:57:08.218	2026-11-15 08:57:08.218
235	2	3	5	\N	350	24	60.00	86.00	بولوني/ألي	49.0000	t	2010-02-13	40870	40870	21	2026-11-15 08:57:08.22	2026-11-15 08:57:08.22
236	2	3	5	\N	350	22	67.00	102.00	بولوني/ألي	49.0000	t	2010-02-13	74200	74200	22	2026-11-15 08:57:08.223	2026-11-15 08:57:08.223
237	2	3	5	\N	350	19	86.00	60.00	بولوني/ألي	49.0000	t	2010-02-13	24000	24000	23	2026-11-15 08:57:08.225	2026-11-15 08:57:08.225
249	2	3	5	1212	1121	12	212.00	12.00	12	212.0000	f	2010-04-24	122	122	24	2026-11-15 08:57:08.251	2026-11-15 08:57:08.251
250	2	3	6	1212	12	212	11.00	11.00	222	12.0000	f	2010-05-04	16	12	1	2026-11-15 08:57:08.254	2026-11-15 08:57:08.254
247	2	3	6	22	122	1212	111.00	22.00	1212	12.0000	t	2010-02-27	7312	7312	2	2026-11-15 08:57:08.247	2026-11-15 08:57:08.247
238	2	3	6	\N	200	17	50.00	70.00	فرنسي	21.0000	t	2010-02-27	1500	1500	3	2026-11-15 08:57:08.226	2026-11-15 08:57:08.226
239	2	3	6	\N	240	10	66.00	92.00		21.0000	t	2010-02-27	600	600	4	2026-11-15 08:57:08.228	2026-11-15 08:57:08.228
240	2	3	6	\N	250	19	52.90	70.70	فرنسي	21.0000	t	2010-02-27	4684	4684	5	2026-11-15 08:57:08.23	2026-11-15 08:57:08.23
241	2	3	6	\N	250	8	58.00	51.50		21.0000	t	2010-02-27	1800	1800	6	2026-11-15 08:57:08.231	2026-11-15 08:57:08.231
242	2	3	6	\N	250	19	60.30	86.60	فرنسي	21.0000	t	2010-02-27	3041	3041	7	2026-11-15 08:57:08.233	2026-11-15 08:57:08.233
243	2	3	6	\N	250	19	60.30	86.60	فرنسي	21.0000	t	2010-02-27	3041	3041	8	2026-11-15 08:57:08.235	2026-11-15 08:57:08.235
244	2	3	6	\N	250	خ 2	61.00	93.50	فرنسي	21.0000	t	2010-02-27	2020	2020	9	2026-11-15 08:57:08.238	2026-11-15 08:57:08.238
245	2	3	6	0	250	خ 2	62.00	90.00	فرنسي	21.0000	t	2010-02-27	450	450	10	2026-11-15 08:57:08.244	2026-11-15 08:57:08.244
246	2	3	6	\N	250	19	63.00	51.30	فرنسي	21.0000	t	2010-02-27	6572	6572	11	2026-11-15 08:57:08.246	2026-11-15 08:57:08.246
110	2	3	4	0	300	13	86.50	61.50	فرنسي	11439.0000	t	2010-02-05	-324	1	0	2026-11-15 08:57:07.989	2026-11-24 16:10:03.887
\.


--
-- Data for Name: stocks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stocks (id, name) FROM stdin;
1	المستودع الرئيسي
2	مستودع المعمل
3	we
\.


--
-- Data for Name: templates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.templates (id, width, length, repeat, "templateNumber", measure, gramage, "createdAt") FROM stdin;
1	33.00	43.00	4	T-1001	33 × 43	275	2026-11-15 08:57:01.646
2	50.00	70.00	8	59	5a	295	2026-11-15 08:57:06.359
3	45.50	60.00	8	362	5	270	2026-11-15 08:57:06.363
4	65.00	44.50	10	63	5A	270	2026-11-15 08:57:06.365
5	46.00	64.00	4	74	5A	300	2026-11-15 08:57:06.366
6	645.00	50.00	8	77	30قرص	300	2026-11-15 08:57:06.368
7	31.00	38.00	1	85	100 A	250	2026-11-15 08:57:06.37
8	46.00	67.00	44	74	25A	250	2026-11-15 08:57:06.372
9	59.00	36.00	1	75	100A	275	2026-11-15 08:57:06.373
10	70.00	43.00	18	359	1فيال	250	2026-11-15 08:57:06.375
11	59.00	43.00	15	359	1فيال	250	2026-11-15 08:57:06.376
12	45.00	70.00	8	376	1فيال	275	2026-11-15 08:57:06.378
13	42.00	65.00	8	30	1	300	2026-11-15 08:57:06.38
14	42.00	67.00	10	364	10	275	2026-11-15 08:57:06.381
15	59.00	45.00	8	296	20	275	2026-11-15 08:57:06.383
16	30.00	68.00	5	322	10	275	2026-11-15 08:57:06.384
17	41.00	70.00	10	324	12	275	2026-11-15 08:57:06.387
18	40.00	64.00	10	76	20	275	2026-11-15 08:57:06.388
19	66.00	50.00	8	66	50	275	2026-11-15 08:57:06.39
20	40.00	58.00	1	367	250	400	2026-11-15 08:57:06.391
21	333.00	70.00	1	70	500	400	2026-11-15 08:57:06.392
22	60.00	485.00	15	71	4	250	2026-11-15 08:57:06.394
23	63.00	50.00	20	69	10قرص	250	2026-11-15 08:57:06.395
24	63.00	50.00	20	69	20قرص	250	2026-11-15 08:57:06.396
25	63.00	50.00	20	69	30قرص	250	2026-11-15 08:57:06.398
26	44.00	70.00	15	19	20قرص	275	2026-11-15 08:57:06.399
27	45.00	30.00	6	309	اقراص	250	2026-11-15 08:57:06.4
28	70.00	455.00	24	87	20	250	2026-11-15 08:57:06.401
29	62.00	38.00	6	269	20	250	2026-11-15 08:57:06.403
30	45.00	60.00	8	349	30	300	2026-11-15 08:57:06.405
31	63.00	48.00	12	82	30	300	2026-11-15 08:57:06.406
32	63.00	48.00	12	82	40	300	2026-11-15 08:57:06.408
33	66.00	415.00	6	218	40	315	2026-11-15 08:57:06.409
34	69.00	515.00	6	219	40	350	2026-11-15 08:57:06.41
35	65.00	41.00	15	60	50	270	2026-11-15 08:57:06.412
36	70.00	50.00	30	15	5غ	250	2026-11-15 08:57:06.413
37	47.00	70.00	16	68	20غ	250	2026-11-15 08:57:06.415
38	46.00	61.00	9	67	40غ	300	2026-11-15 08:57:06.416
39	46.00	56.00	8	62	6	275	2026-11-15 08:57:06.417
40	48.00	60.00	8	72	10	270	2026-11-15 08:57:06.418
41	50.00	70.00	12	80	50	275	2026-11-15 08:57:06.421
42	50.00	70.00	9	81	70غ	275	2026-11-15 08:57:06.422
43	50.00	70.00	15	73	10	275	2026-11-15 08:57:06.423
44	64.00	50.00	12	83	12	275	2026-11-15 08:57:06.425
45	60.00	43.00	6	7		340	2026-11-15 08:57:06.426
46	67.00	37.00	3	337	60مل	350	2026-11-15 08:57:06.427
47	50.00	64.00	6	323	60م	350	2026-11-15 08:57:06.429
48	50.00	67.00	6	ملعقة/327	100مل	350	2026-11-15 08:57:06.43
49	46.00	67.00	6	86	100مل	350	2026-11-15 08:57:06.431
50	46.00	67.00	6	86	60 مل	350	2026-11-15 08:57:06.433
51	355.00	465.00	12	65	1A	275	2026-11-15 08:57:06.434
52	48.00	68.00	24	302	1A	275	2026-11-15 08:57:06.435
53	41.00	70.00	10	360	6	300	2026-11-15 08:57:06.437
54	70.00	40.00	10	343	10	300	2026-11-15 08:57:06.439
55	62.00	43.00	8	344	20	300	2026-11-15 08:57:06.44
56	45.00	70.00	10	84	30	300	2026-11-15 08:57:06.442
57	395.00	70.00	12	11	20	300	2026-11-15 08:57:06.443
58	31.00	40.00	4	185	20	300	2026-11-15 08:57:06.444
59	32.00	50.00	6	29	10	300	2026-11-15 08:57:06.446
60	42.00	66.00	15	346	20	250	2026-11-15 08:57:06.447
61	50.00	68.00	24	6	20	250	2026-11-15 08:57:06.448
62	48.00	64.00	20	33	20	250	2026-11-15 08:57:06.45
63	495.00	69.00	12	345	20	275	2026-11-15 08:57:06.451
64	36.00	55.00	6	2	20 	300	2026-11-15 08:57:06.454
65	55.00	36.00	6	2	30قرص	300	2026-11-15 08:57:06.456
66	50.00	31.00	1	25	30	300	2026-11-15 08:57:06.457
67	32.00	46.00	6	27	30	270	2026-11-15 08:57:06.46
68	63.00	50.00	20	69	30 	270	2026-11-15 08:57:06.461
69	35.00	50.00	6	23	50	270	2026-11-15 08:57:06.463
70	29.00	52.00	1	24	500	400	2026-11-15 08:57:06.465
71	31.00	39.00	6	188	4	275	2026-11-15 08:57:06.466
72	35.00	52.00	9	12		275	2026-11-15 08:57:06.468
73	40.00	68.00	15	13		275	2026-11-15 08:57:06.471
74	49.00	60.00	12	14	6بويضات	275	2026-11-15 08:57:06.474
75	57.00	41.00	9	17		275	2026-11-15 08:57:06.476
76	45.00	67.00	16	21	20غ	250	2026-11-15 08:57:06.477
77	333.00	70.00	1	70	500كبسولة	400	2026-11-15 08:57:06.479
78	30.00	40.00	4	312/B	اقراص	275	2026-11-15 08:57:06.48
79	33.00	43.00	4	312/A		275	2026-11-15 08:57:06.482
80	39.00	21.00	3	313/A	20 قرص	275	2026-11-15 08:57:06.483
81	40.00	30.00	9	310/M	5غ	250	2026-11-15 08:57:06.485
82	40.00	30.00	30	309/2	50قرص	250	2026-11-15 08:57:06.487
83	44.00	19.00	3	315/1	100قرص	300	2026-11-15 08:57:06.488
84	45.00	30.00	6	309/1	10قرص	270	2026-11-15 08:57:06.49
85	39.00	25.00	6	310/A	20قرص	245	2026-11-15 08:57:06.491
86	70.00	50.00	12	80	50 قرص	275	2026-11-15 08:57:06.493
87	52.00	54.00	2	24	500 قرص	400	2026-11-15 08:57:06.494
88	50.00	66.00	8	66	50 كبسولة	275	2026-11-15 08:57:06.496
89	67.00	51.00	6	187		350	2026-11-15 08:57:06.497
90	50.00	67.00	6	321	100مل	350	2026-11-15 08:57:06.499
91	70.00	45.00	8	376	1	250	2026-11-15 08:57:06.501
92	67.00	50.00	6	327	100مل	350	2026-11-15 08:57:06.503
93	66.00	50.00	16	31	10غ	250	2026-11-15 08:57:06.505
94	40.00	60.00	9	32	30غ	275	2026-11-15 08:57:06.506
95	51.00	61.00	9	التصدير34	30غ	300	2026-11-15 08:57:06.508
96	51.00	61.00	9	94	30غ	300	2026-11-15 08:57:06.509
97	50.00	70.00	9	35	50غ	300	2026-11-15 08:57:06.51
98	44.00	64.00	9	38	40غ	270	2026-11-15 08:57:06.512
99	35.00	50.00	10	39	3بويضات	270	2026-11-15 08:57:06.513
100	70.00	50.00	20	369	10غ	250	2026-11-15 08:57:06.515
101	70.00	50.00	12	1	40غ	275	2026-11-15 08:57:06.516
102	70.00	44.00	6	354	100مل	350	2026-11-15 08:57:06.518
103	695.00	295.00	3	375	125مل	350	2026-11-15 08:57:06.52
104	39.00	22.00	1	347	50مل	350	2026-11-15 08:57:06.522
105	46.00	25.00	1	347	100مل	350	2026-11-15 08:57:06.523
106	67.00	39.00	4	357	50مل	350	2026-11-15 08:57:06.525
107	70.00	44.00	1	330		350	2026-11-15 08:57:06.526
108	46.00	28.00	1	262		350	2026-11-15 08:57:06.528
109	54.00	38.00	1	165		385	2026-11-15 08:57:06.53
110	55.00	37.00	1	166		385	2026-11-15 08:57:06.531
111	65.00	44.00	1	167		400	2026-11-15 08:57:06.533
112	73.00	48.00	1	168		400	2026-11-15 08:57:06.538
113	45.00	44.00	1	226		400	2026-11-15 08:57:06.54
114	67.00	35.00	2	249		400	2026-11-15 08:57:06.543
115	50.00	29.00	8	50		250	2026-11-15 08:57:06.545
116	66.00	48.00	8	51		250	2026-11-15 08:57:06.549
117	52.00	27.00	3	160		250	2026-11-15 08:57:06.551
118	47.00	23.00	3	192		250	2026-11-15 08:57:06.555
119	50.00	35.00	6	52		270	2026-11-15 08:57:06.557
120	47.00	31.00	6	248		275	2026-11-15 08:57:06.558
121	52.00	23.00	4	186/1		270	2026-11-15 08:57:06.56
122	45.00	23.00	3	186/2		270	2026-11-15 08:57:06.561
123	46.00	23.00	3	254		270	2026-11-15 08:57:06.564
124	43.00	32.00	6	316		270	2026-11-15 08:57:06.566
125	57.00	41.00	9	263	30غ	275	2026-11-15 08:57:06.57
126	69.00	50.00	9	246	50غ	300	2026-11-15 08:57:06.574
127	40.00	26.00	3	314		300	2026-11-15 08:57:06.576
128	52.00	36.00	9	162	20غ	275	2026-11-15 08:57:06.578
129	72.00	51.00	30	272	5غ	250	2026-11-15 08:57:06.581
130	66.00	50.00	15	16	8تحاميل	275	2026-11-15 08:57:06.583
131	64.00	50.00	15	270	8تحاميل	275	2026-11-15 08:57:06.585
132	40.00	32.00	6	313/T		275	2026-11-15 08:57:06.587
133	68.00	485.00	15	18	10تحاميل	275	2026-11-15 08:57:06.589
134	48.00	33.00	6	26	10تحاميل	275	2026-11-15 08:57:06.593
135	62.00	52.00	12	193	10تحاميل	300	2026-11-15 08:57:06.595
136	445.00	32.00	6	20		275	2026-11-15 08:57:06.596
137	62.00	40.00	8	356	10بويضات	300	2026-11-15 08:57:06.598
138	65.00	42.00	15	301	10مل قطرة	275	2026-11-15 08:57:06.6
139	43.00	25.00	6	311	43	275	2026-11-15 08:57:06.601
140	69.00	50.00	24	10	10مل قطرة	250	2026-11-15 08:57:06.603
141	51.00	28.00	1	40		350	2026-11-15 08:57:06.605
142	70.00	50.00	8	41		300	2026-11-15 08:57:06.607
143	45.00	32.00	4	42		300	2026-11-15 08:57:06.609
144	56.00	32.00	1	43		350	2026-11-15 08:57:06.61
145	68.00	38.00	1	44		350	2026-11-15 08:57:06.612
146	52.00	30.00	1	45		350	2026-11-15 08:57:06.614
147	53.00	30.00	1	46		350	2026-11-15 08:57:06.615
148	70.00	50.00	21	47		250	2026-11-15 08:57:06.616
149	70.00	50.00	10	48		300	2026-11-15 08:57:06.618
150	75.00	40.00	3	326		300	2026-11-15 08:57:06.621
151	745.00	50.00	2	53		325	2026-11-15 08:57:06.622
152	70.00	50.00	2	329		300	2026-11-15 08:57:06.624
153	30.00	29.00	1	317		325	2026-11-15 08:57:06.626
154	34.00	28.00	1	317		325	2026-11-15 08:57:06.628
155	50.00	60.00	4	120	test	300	2026-11-17 16:40:57.293
156	65.00	40.00	10	26097	الكتتون 25 25	250	2026-11-18 11:26:54.651
\.


--
-- Data for Name: traders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.traders (id, name, phone, fax, "createdAt") FROM stdin;
1	تاجر الورق المركزي	011-5555555	\N	2026-11-15 08:57:01.636
2	as			2026-11-15 08:57:06.328
\.


--
-- Data for Name: works; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.works (id, name, "customerId", "templateId", uv, lam, mat, bals, "createdAt", "updatedAt") FROM stdin;
1	علبة نموذجية	1	1	1	0	0	f	2026-11-15 08:57:01.65	2026-11-15 08:57:01.65
2	اميكاسين500 امبول 5أمبولات	2	4	0	0	0	f	2026-11-15 08:57:06.634	2026-11-15 08:57:06.634
3	اميكاسين100 امبول 5أمبولات	2	4	0	0	0	f	2026-11-15 08:57:06.644	2026-11-15 08:57:06.644
4	كافيت كبار امبول 5أمبولات	2	4	0	0	0	f	2026-11-15 08:57:06.646	2026-11-15 08:57:06.646
5	كافيت أطفال امبول 5أمبولات	2	4	0	0	0	f	2026-11-15 08:57:06.649	2026-11-15 08:57:06.649
6	رانتان امبول5أمبولات	2	4	0	0	0	f	2026-11-15 08:57:06.651	2026-11-15 08:57:06.651
7	جنتاسين20 امبول	2	4	0	0	0	f	2026-11-15 08:57:06.654	2026-11-15 08:57:06.654
8	اتراكوريوم امبول	2	2	1	0	0	f	2026-11-15 08:57:06.656	2026-11-15 08:57:06.656
9	هيامول 5مل امبول	2	2	0	0	0	f	2026-11-15 08:57:06.658	2026-11-15 08:57:06.658
10	بامباسول 5مل امبول	2	2	1	0	0	f	2026-11-15 08:57:06.66	2026-11-15 08:57:06.66
11	دوبامين 5مل امبول	2	2	1	0	0	f	2026-11-15 08:57:06.662	2026-11-15 08:57:06.662
12	ميوستغمين2,5 امبول	2	2	0	0	0	f	2026-11-15 08:57:06.664	2026-11-15 08:57:06.664
13	ميغلوم5مل امبول	2	2	1	0	0	f	2026-11-15 08:57:06.665	2026-11-15 08:57:06.665
14	هيامول بلص امبول	2	4	1	0	0	f	2026-11-15 08:57:06.667	2026-11-15 08:57:06.667
15	ديلونيد أقراص  30قرص	2	6	0	0	0	f	2026-11-15 08:57:06.67	2026-11-15 08:57:06.67
16	ديكلون75	2	7	0	0	0	f	2026-11-15 08:57:06.672	2026-11-15 08:57:06.672
17	ديكلون75	2	8	0	0	0	f	2026-11-15 08:57:06.674	2026-11-15 08:57:06.674
18	ميوستغمين0,5	2	9	0	0	0	f	2026-11-15 08:57:06.676	2026-11-15 08:57:06.676
19	هياتازيم1غ	2	10	1	0	0	f	2026-11-15 08:57:06.678	2026-11-15 08:57:06.678
20	سيفوتاكسيم0,5	2	10	1	0	0	f	2026-11-15 08:57:06.68	2026-11-15 08:57:06.68
21	سيفوتاكسيم1	2	10	1	0	0	f	2026-11-15 08:57:06.681	2026-11-15 08:57:06.681
22	هياتازيم0,5	2	11	1	0	0	f	2026-11-15 08:57:06.683	2026-11-15 08:57:06.683
23	سيفوتاكسيم1	2	12	1	0	0	f	2026-11-15 08:57:06.685	2026-11-15 08:57:06.685
24	سيفوتاكسيم0,5	2	12	1	0	0	f	2026-11-15 08:57:06.687	2026-11-15 08:57:06.687
25	ليدوكائين%1	2	13	0	0	0	f	2026-11-15 08:57:06.689	2026-11-15 08:57:06.689
26	ليددوكائين%2	2	13	0	0	0	f	2026-11-15 08:57:06.691	2026-11-15 08:57:06.691
27	إيترانكس 10قرص	2	14	1	0	0	f	2026-11-15 08:57:06.693	2026-11-15 08:57:06.693
28	إيترانكس 20قرص	2	15	2	0	0	f	2026-11-15 08:57:06.696	2026-11-15 08:57:06.696
29	زينكول  20كبسولة	2	15	1	0	0	f	2026-11-15 08:57:06.697	2026-11-15 08:57:06.697
30	بيتاكسام500  20كبسولة افغانستان	2	16	1	0	0	f	2026-11-15 08:57:06.699	2026-11-15 08:57:06.699
31	مونوكسام500 20كبسولة افغانستان	2	16	1	0	0	f	2026-11-15 08:57:06.701	2026-11-15 08:57:06.701
32	كلوكسام500 20 افغانستان	2	16	1	0	0	f	2026-11-15 08:57:06.704	2026-11-15 08:57:06.704
33	لينكومايسين500 12كبسولة	2	17	0	0	0	f	2026-11-15 08:57:06.706	2026-11-15 08:57:06.706
34	اموكسام500 20كبسولة	2	18	0	0	0	f	2026-11-15 08:57:06.708	2026-11-15 08:57:06.708
35	أنتي دول 20كبسولة	2	18	0	0	0	f	2026-11-15 08:57:06.71	2026-11-15 08:57:06.71
36	أنتي دول فورت 20كبسولة	2	18	0	0	0	f	2026-11-15 08:57:06.711	2026-11-15 08:57:06.711
37	سلدين20كبسولة	2	18	1	0	0	f	2026-11-15 08:57:06.713	2026-11-15 08:57:06.713
38	سينارزين75 20كبسولة	2	18	0	0	0	f	2026-11-15 08:57:06.714	2026-11-15 08:57:06.714
39	ميبرازول20    20كبسولة	2	18	1	0	0	f	2026-11-15 08:57:06.716	2026-11-15 08:57:06.716
40	ميبرازول40  20كبسولة	2	18	1	0	0	f	2026-11-15 08:57:06.718	2026-11-15 08:57:06.718
41	نيسان250 20كبسولة	2	18	1	0	0	f	2026-11-15 08:57:06.721	2026-11-15 08:57:06.721
42	نيسان500 20قرص	2	18	1	0	0	f	2026-11-15 08:57:06.723	2026-11-15 08:57:06.723
43	نوفات 20قرص	2	18	0	0	0	f	2026-11-15 08:57:06.725	2026-11-15 08:57:06.725
44	ستاتيستات2020كبسولة	2	18	1	0	0	f	2026-11-15 08:57:06.727	2026-11-15 08:57:06.727
45	ستاتيستات40 20كبسولة	2	18	1	0	0	f	2026-11-15 08:57:06.729	2026-11-15 08:57:06.729
46	هريماكس20كبسولة	2	18	1	0	0	f	2026-11-15 08:57:06.73	2026-11-15 08:57:06.73
47	ايزونترا20 20كبسولة	2	18	1	0	0	f	2026-11-15 08:57:06.732	2026-11-15 08:57:06.732
48	ايتامبي400 30قرص	2	18	1	0	0	f	2026-11-15 08:57:06.733	2026-11-15 08:57:06.733
49	تروكسي فين 20كبسولة	2	18	0	0	0	f	2026-11-15 08:57:06.735	2026-11-15 08:57:06.735
50	كلوكسام500  250 كبسولة	2	20	0	0	0	f	2026-11-15 08:57:06.737	2026-11-15 08:57:06.737
51	 فيغرامكس50 4قرص	2	22	1	0	0	f	2026-11-15 08:57:06.74	2026-11-15 08:57:06.74
52	فيغرامكس100 4قرص	2	22	1	0	0	f	2026-11-15 08:57:06.742	2026-11-15 08:57:06.742
53	إيترانكس 4قرص	2	22	1	0	0	f	2026-11-15 08:57:06.743	2026-11-15 08:57:06.743
54	اوندال4 اقراص10قرص	2	23	0	0	0	f	2026-11-15 08:57:06.745	2026-11-15 08:57:06.745
55	اوندال8 اقراص10قرص	2	23	0	0	0	f	2026-11-15 08:57:06.747	2026-11-15 08:57:06.747
56	ارغولين اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.749	2026-11-15 08:57:06.749
57	ديكلون100 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.75	2026-11-15 08:57:06.75
58	دوبال-م اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.751	2026-11-15 08:57:06.751
59	سوبر5 اقراص20قرص	2	24	1	0	0	f	2026-11-15 08:57:06.754	2026-11-15 08:57:06.754
60	سيلاجيل اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.756	2026-11-15 08:57:06.756
61	سينارزين25 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.758	2026-11-15 08:57:06.758
62	كابتوفين25 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.759	2026-11-15 08:57:06.759
63	كابتوفين50 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.761	2026-11-15 08:57:06.761
64	كولشيسين اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.763	2026-11-15 08:57:06.763
65	لوريلو اقراص20قرص	2	24	1	0	0	f	2026-11-15 08:57:06.765	2026-11-15 08:57:06.765
66	لازين اقراص20قرص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.766	2026-11-15 08:57:06.766
67	نيودول اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.768	2026-11-15 08:57:06.768
68	هيابوكسيد اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.77	2026-11-15 08:57:06.77
69	هيانيل اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:06.773	2026-11-15 08:57:06.773
70	دوبال فورت اقراص20قرص	2	26	0	0	0	f	2026-11-15 08:57:06.774	2026-11-15 08:57:06.774
71	كوردان اقراص 20قرص	2	26	0	0	0	f	2026-11-15 08:57:06.776	2026-11-15 08:57:06.776
72	بيزورات10 اقراص 20قرص	2	26	0	0	0	f	2026-11-15 08:57:06.777	2026-11-15 08:57:06.777
73	كابتوبلس50/25 اقراص 20قرص	2	26	0	0	0	f	2026-11-15 08:57:06.779	2026-11-15 08:57:06.779
74	ريمول اقراص20قرص	2	26	0	0	0	f	2026-11-15 08:57:06.781	2026-11-15 08:57:06.781
75	باراميت اقراص20قرص	2	26	0	0	0	f	2026-11-15 08:57:06.782	2026-11-15 08:57:06.782
76	كيرول25 اقراص20قرص	2	26	0	0	0	f	2026-11-15 08:57:06.783	2026-11-15 08:57:06.783
77	دولوكسيكام اقراص20قرص	2	26	1	0	0	f	2026-11-15 08:57:06.785	2026-11-15 08:57:06.785
78	باراميت	2	27	0	0	0	f	2026-11-15 08:57:06.788	2026-11-15 08:57:06.788
79	هياسيللين500000	2	27	0	0	0	f	2026-11-15 08:57:06.79	2026-11-15 08:57:06.79
80	هيانيل تصدير حجم صغير20قرص	2	28	0	0	0	f	2026-11-15 08:57:06.791	2026-11-15 08:57:06.791
81	ستاتيستات80 20قرص	2	29	1	0	0	f	2026-11-15 08:57:06.793	2026-11-15 08:57:06.793
82	رانتان 20قرص	2	29	1	0	0	f	2026-11-15 08:57:06.795	2026-11-15 08:57:06.795
83	فيتا3 30 مضغوطة	2	30	0	0	0	f	2026-11-15 08:57:06.797	2026-11-15 08:57:06.797
84	فالبرون500 40قرص	2	34	1	0	0	f	2026-11-15 08:57:06.798	2026-11-15 08:57:06.798
85	فالبرون200 40قرص	2	33	1	0	0	f	2026-11-15 08:57:06.799	2026-11-15 08:57:06.799
86	اوغماسيل1000 اقراص6قرص	2	39	1	0	0	f	2026-11-15 08:57:06.801	2026-11-15 08:57:06.801
87	اوغماسيل1000 10قرص	2	40	1	0	0	f	2026-11-15 08:57:06.804	2026-11-15 08:57:06.804
88	اوغماسيل625 10قرص	2	40	0	0	0	f	2026-11-15 08:57:06.806	2026-11-15 08:57:06.806
89	ايبتون اقراص50قرص	2	35	0	0	0	f	2026-11-15 08:57:06.808	2026-11-15 08:57:06.808
90	دياجوكسين اقراص50قرص	2	35	0	0	0	f	2026-11-15 08:57:06.809	2026-11-15 08:57:06.809
91	هياليبسين	2	41	0	0	0	f	2026-11-15 08:57:06.812	2026-11-15 08:57:06.812
92	بولي كورت مرهم عيني	2	36	0	0	0	f	2026-11-15 08:57:06.813	2026-11-15 08:57:06.813
93	بولي ميسين مرهم عيني	2	36	0	0	0	f	2026-11-15 08:57:06.815	2026-11-15 08:57:06.815
94	فوسين مرهم عيني	2	36	0	0	0	f	2026-11-15 08:57:06.817	2026-11-15 08:57:06.817
95	ايزون مرهم عيني	2	36	0	0	0	f	2026-11-15 08:57:06.818	2026-11-15 08:57:06.818
96	اريترومايسين مرهم عيني	2	36	0	0	0	f	2026-11-15 08:57:06.821	2026-11-15 08:57:06.821
97	نيستاغرام مرهم	2	37	0	0	0	f	2026-11-15 08:57:06.823	2026-11-15 08:57:06.823
98	نيستاغرام كريم	2	37	0	0	0	f	2026-11-15 08:57:06.825	2026-11-15 08:57:06.825
99	فوسين مرهم	2	37	0	0	0	f	2026-11-15 08:57:06.826	2026-11-15 08:57:06.826
100	فوسين كريم	2	37	0	0	0	f	2026-11-15 08:57:06.828	2026-11-15 08:57:06.828
101	درموتان مرهم	2	37	0	0	0	f	2026-11-15 08:57:06.829	2026-11-15 08:57:06.829
102	درموتان كريم	2	37	0	0	0	f	2026-11-15 08:57:06.831	2026-11-15 08:57:06.831
103	ادرمين كريم	2	37	0	0	0	f	2026-11-15 08:57:06.832	2026-11-15 08:57:06.832
104	بانتون كريم	2	37	0	0	0	f	2026-11-15 08:57:06.833	2026-11-15 08:57:06.833
105	غليبروكت كريم	2	37	0	0	0	f	2026-11-15 08:57:06.835	2026-11-15 08:57:06.835
106	ديكلون جل	2	37	0	0	0	f	2026-11-15 08:57:06.837	2026-11-15 08:57:06.837
107	هياميتازون مرهم	2	37	0	0	0	f	2026-11-15 08:57:06.839	2026-11-15 08:57:06.839
108	هياميتازون كريم	2	37	0	0	0	f	2026-11-15 08:57:06.841	2026-11-15 08:57:06.841
109	نيودرم مرهم	2	37	0	0	0	f	2026-11-15 08:57:06.842	2026-11-15 08:57:06.842
110	نيودرم كريم	2	37	0	0	0	f	2026-11-15 08:57:06.844	2026-11-15 08:57:06.844
111	مومي ديرم مرهم	2	37	0	0	0	f	2026-11-15 08:57:06.845	2026-11-15 08:57:06.845
112	مومي ديرم كريم	2	37	0	0	0	f	2026-11-15 08:57:06.847	2026-11-15 08:57:06.847
113	نيستاغرام مرهم	2	38	0	0	0	f	2026-11-15 08:57:06.848	2026-11-15 08:57:06.848
114	نيستاغرام كريم	2	38	0	0	0	f	2026-11-15 08:57:06.849	2026-11-15 08:57:06.849
115	هادي كريم	2	38	0	0	0	f	2026-11-15 08:57:06.85	2026-11-15 08:57:06.85
116	كروتال كريم	2	38	0	0	0	f	2026-11-15 08:57:06.854	2026-11-15 08:57:06.854
117	منتولي كريم	2	38	1	0	0	f	2026-11-15 08:57:06.856	2026-11-15 08:57:06.856
118	بولي سان جل	2	42	0	0	0	f	2026-11-15 08:57:06.857	2026-11-15 08:57:06.857
119	ديكلون12,5  10 تحاميل	2	43	0	0	0	f	2026-11-15 08:57:06.859	2026-11-15 08:57:06.859
120	ديكلون25  10 تحاميل	2	43	0	0	0	f	2026-11-15 08:57:06.861	2026-11-15 08:57:06.861
121	ديكلون50 10 تحاميل	2	43	0	0	0	f	2026-11-15 08:57:06.863	2026-11-15 08:57:06.863
122	ديكلون100 10 تحاميل	2	43	0	0	0	f	2026-11-15 08:57:06.864	2026-11-15 08:57:06.864
123	انتي دول 10 تحاميل	2	43	0	0	0	f	2026-11-15 08:57:06.866	2026-11-15 08:57:06.866
124	بيرول-د 10 تحاميل	2	43	0	0	0	f	2026-11-15 08:57:06.868	2026-11-15 08:57:06.868
125	بيرول 10 تحاميل	2	43	0	0	0	f	2026-11-15 08:57:06.871	2026-11-15 08:57:06.871
126	نيودول 10 تحاميل	2	43	0	0	0	f	2026-11-15 08:57:06.872	2026-11-15 08:57:06.872
127	ميسالازين 12 تحميلة	2	44	0	0	0	f	2026-11-15 08:57:06.874	2026-11-15 08:57:06.874
128	غليبروكت 12 تحميلة	2	44	0	0	0	f	2026-11-15 08:57:06.875	2026-11-15 08:57:06.875
129	سبازمولين صغار 12تحميلة	2	44	0	0	0	f	2026-11-15 08:57:06.877	2026-11-15 08:57:06.877
130	سبازمولين كبار 12 تحميلة	2	44	0	0	0	f	2026-11-15 08:57:06.878	2026-11-15 08:57:06.878
131	ارغولين 12 تحميلة	2	44	0	0	0	f	2026-11-15 08:57:06.88	2026-11-15 08:57:06.88
132	فيبرامول صغار 12 تحميلة	2	44	1	0	0	f	2026-11-15 08:57:06.882	2026-11-15 08:57:06.882
133	فيبرامول كبار 12 تحميلة	2	44	1	0	0	f	2026-11-15 08:57:06.883	2026-11-15 08:57:06.883
134	اوغماسيل فورت 60مل شراب	2	46	1	0	0	f	2026-11-15 08:57:06.885	2026-11-15 08:57:06.885
135	اوغماسيل 312,5 60مل شراب	2	46	1	0	0	f	2026-11-15 08:57:06.887	2026-11-15 08:57:06.887
136	اوغماسيل 156,25 60مل شراب	2	46	1	0	0	f	2026-11-15 08:57:06.889	2026-11-15 08:57:06.889
137	بيتاكسام250  60مل شراب	2	47	0	0	0	f	2026-11-15 08:57:06.89	2026-11-15 08:57:06.89
138	هياتوس 100مل شراب كبار	2	48	0	0	0	f	2026-11-15 08:57:06.892	2026-11-15 08:57:06.892
139	هيامول 100مل شراب	2	48	1	0	0	f	2026-11-15 08:57:06.894	2026-11-15 08:57:06.894
140	هيابكت100مل شراب	2	48	0	0	0	f	2026-11-15 08:57:06.896	2026-11-15 08:57:06.896
141	لوريلو 100مل اطفال شراب	2	48	1	0	0	f	2026-11-15 08:57:06.897	2026-11-15 08:57:06.897
142	نيسان100مل اطفال شراب	2	48	1	0	0	f	2026-11-15 08:57:06.899	2026-11-15 08:57:06.899
143	سيبروفلوكساسين فيال100مل	2	49	1	0	0	f	2026-11-15 08:57:06.9	2026-11-15 08:57:06.9
144	ميترونيدازول فيال 100مل	2	49	0	0	0	f	2026-11-15 08:57:06.902	2026-11-15 08:57:06.902
145	مانيتول فيال100مل	2	49	0	0	0	f	2026-11-15 08:57:06.904	2026-11-15 08:57:06.904
146	كلوكسام250 60مل	2	50	0	0	0	f	2026-11-15 08:57:06.906	2026-11-15 08:57:06.906
147	هيافوريل 60مل شراب	2	50	0	0	0	f	2026-11-15 08:57:06.909	2026-11-15 08:57:06.909
148	اوغماسيل312,5 60مل شراب	2	50	1	0	0	f	2026-11-15 08:57:06.911	2026-11-15 08:57:06.911
149	اوغماسيل156,25 60مل شراب	2	50	1	0	0	f	2026-11-15 08:57:06.913	2026-11-15 08:57:06.913
150	تريام كورت 1أمبولة	2	51	0	0	0	f	2026-11-15 08:57:06.914	2026-11-15 08:57:06.914
151	بيتا كورت 1أمبولة	2	51	0	0	0	f	2026-11-15 08:57:06.916	2026-11-15 08:57:06.916
152	تريام كورت ا أمبولة	2	52	0	0	0	f	2026-11-15 08:57:06.918	2026-11-15 08:57:06.918
153	بيتا كورت 1أمبولة	2	52	0	0	0	f	2026-11-15 08:57:06.919	2026-11-15 08:57:06.919
154	سوبراكسيميد200 6قرص	3	53	1	0	0	f	2026-11-15 08:57:06.921	2026-11-15 08:57:06.921
155	سوبراكسيميد400  6قرص	3	53	1	0	0	f	2026-11-15 08:57:06.922	2026-11-15 08:57:06.922
156	ميدي-فلو 10كبسولات	3	53	1	0	0	f	2026-11-15 08:57:06.924	2026-11-15 08:57:06.924
157	كولدفري ن/ط 10كبسولات	3	54	1	0	0	f	2026-11-15 08:57:06.926	2026-11-15 08:57:06.926
158	زينيستات 20كبسولة	3	55	1	0	0	f	2026-11-15 08:57:06.928	2026-11-15 08:57:06.928
159	كولدفري20كبسولة	3	55	1	0	0	f	2026-11-15 08:57:06.93	2026-11-15 08:57:06.93
160	اسبيريكس8120قرص	3	56	1	0	0	f	2026-11-15 08:57:06.932	2026-11-15 08:57:06.932
161	غاباميد40020 محفظة	3	56	1	0	0	f	2026-11-15 08:57:06.934	2026-11-15 08:57:06.934
162	غاباميد 300 20 محفظة	3	56	1	0	0	f	2026-11-15 08:57:06.936	2026-11-15 08:57:06.936
163	اسبيريكس81 30قرص ن/ط	3	57	1	0	0	f	2026-11-15 08:57:06.937	2026-11-15 08:57:06.937
164	غاباميد100 ن/ط	3	57	1	0	0	f	2026-11-15 08:57:06.939	2026-11-15 08:57:06.939
165	سيبال	3	57	1	0	0	f	2026-11-15 08:57:06.941	2026-11-15 08:57:06.941
166	اولتراكود	3	57	0	0	0	f	2026-11-15 08:57:06.943	2026-11-15 08:57:06.943
167	ديكافيتامين	3	57	0	0	0	f	2026-11-15 08:57:06.945	2026-11-15 08:57:06.945
168	تولميد	3	57	0	0	0	f	2026-11-15 08:57:06.947	2026-11-15 08:57:06.947
169	فيراميد400	3	57	1	0	0	f	2026-11-15 08:57:06.95	2026-11-15 08:57:06.95
170	اندوميد75 مديد	3	57	0	0	0	f	2026-11-15 08:57:06.951	2026-11-15 08:57:06.951
171	اسي برام 20/10	3	57	0	0	0	f	2026-11-15 08:57:06.953	2026-11-15 08:57:06.953
172	ريسبيريدين 4	3	57	1	0	0	f	2026-11-15 08:57:06.955	2026-11-15 08:57:06.955
173	ترانكوميد	3	57	0	0	0	f	2026-11-15 08:57:06.956	2026-11-15 08:57:06.956
174	زينيستات ن/ط 20كبسولة	3	58	1	0	0	f	2026-11-15 08:57:06.958	2026-11-15 08:57:06.958
175	سوبراكسيميد200 6محافظ	3	58	1	0	0	f	2026-11-15 08:57:06.965	2026-11-15 08:57:06.965
176	سوبراكسيميد400 6محافظ	3	58	1	0	0	f	2026-11-15 08:57:06.967	2026-11-15 08:57:06.967
177	سيفادروكس250 20كبسولة	3	58	1	0	0	f	2026-11-15 08:57:06.968	2026-11-15 08:57:06.968
178	سيفادروكس500 20كبسولة	3	58	1	0	0	f	2026-11-15 08:57:06.97	2026-11-15 08:57:06.97
179	سينغوميد5 اطفال10قرص	3	59	1	0	0	f	2026-11-15 08:57:06.972	2026-11-15 08:57:06.972
180	سنغوميد10 كبار10قرص	3	59	1	0	0	f	2026-11-15 08:57:06.975	2026-11-15 08:57:06.975
181	كلارامكس10قرص	3	59	1	0	0	f	2026-11-15 08:57:06.977	2026-11-15 08:57:06.977
182	ميتيدين150 10قرص	3	59	1	0	0	f	2026-11-15 08:57:06.979	2026-11-15 08:57:06.979
183	ديكساجيكس10قرص	3	59	1	0	0	f	2026-11-15 08:57:06.981	2026-11-15 08:57:06.981
184	دي-نيدازول اقراص	3	26	1	0	0	f	2026-11-15 08:57:06.983	2026-11-15 08:57:06.983
185	دولوبسكوميد اقراص	3	26	0	0	0	f	2026-11-15 08:57:06.985	2026-11-15 08:57:06.985
186	الكتون100 اقراص20قرص	3	26	0	0	0	f	2026-11-15 08:57:06.986	2026-11-15 08:57:06.986
187	الكتون50 اقراص10قرص	3	26	0	0	0	f	2026-11-15 08:57:06.989	2026-11-15 08:57:06.989
188	كيتوفين مديد	3	26	0	0	0	f	2026-11-15 08:57:06.99	2026-11-15 08:57:06.99
189	ميداكس20قرص	3	26	0	0	0	f	2026-11-15 08:57:06.992	2026-11-15 08:57:06.992
190	ايرغوميد اقراص20قرص	3	26	1	0	0	f	2026-11-15 08:57:06.994	2026-11-15 08:57:06.994
191	الكتون25 20قرص	3	60	0	0	0	f	2026-11-15 08:57:06.997	2026-11-15 08:57:06.997
192	فولتاميد50 10قرص	3	60	1	0	0	f	2026-11-15 08:57:06.998	2026-11-15 08:57:06.998
193	بوسكوميد20قرص	3	60	0	0	0	f	2026-11-15 08:57:07	2026-11-15 08:57:07
194	امبروكسول-ميديكو20قرص	3	60	1	0	0	f	2026-11-15 08:57:07.002	2026-11-15 08:57:07.002
195	استوميد أقراص20قرص	3	61	0	0	0	f	2026-11-15 08:57:07.004	2026-11-15 08:57:07.004
196	باسبيران اقراص 20قرص	3	61	0	0	0	f	2026-11-15 08:57:07.006	2026-11-15 08:57:07.006
197	كابتوميد اقراص20قرص	3	61	0	0	0	f	2026-11-15 08:57:07.007	2026-11-15 08:57:07.007
198	نيستاميد اقراص20قرص	3	61	0	0	0	f	2026-11-15 08:57:07.01	2026-11-15 08:57:07.01
199	الليرجيكس	3	61	0	0	0	f	2026-11-15 08:57:07.013	2026-11-15 08:57:07.013
200	برومكسين اقراص20قرص	3	61	0	0	0	f	2026-11-15 08:57:07.015	2026-11-15 08:57:07.015
201	ديكساميد0,5 اقراص20قرص	3	62	0	0	0	f	2026-11-15 08:57:07.017	2026-11-15 08:57:07.017
202	ديكساميد1,5 اقراص20قرص	3	62	0	0	0	f	2026-11-15 08:57:07.018	2026-11-15 08:57:07.018
203	الكتون25 اقراص20قرص	3	62	0	0	0	f	2026-11-15 08:57:07.021	2026-11-15 08:57:07.021
204	باسبيران اقراص20قرص	3	62	0	0	0	f	2026-11-15 08:57:07.022	2026-11-15 08:57:07.022
205	كونوزيد25/5اقراص20قرص	3	62	0	0	0	f	2026-11-15 08:57:07.024	2026-11-15 08:57:07.024
206	سيبروهبتادين  اقراص 	4	62	0	0	0	f	2026-11-15 08:57:07.028	2026-11-15 08:57:07.028
207	ميتيدين250 20قرص	3	63	0	0	0	f	2026-11-15 08:57:07.03	2026-11-15 08:57:07.03
208	ميتيدين150 20قرص	3	63	1	0	0	f	2026-11-15 08:57:07.032	2026-11-15 08:57:07.032
209	تولوكس احمر 20حب مص	3	64	1	0	0	f	2026-11-15 08:57:07.034	2026-11-15 08:57:07.034
210	كلارامكس 30قرص اقراص	3	65	1	0	0	f	2026-11-15 08:57:07.037	2026-11-15 08:57:07.037
211	اولتراكود30قرص	3	66	0	0	0	f	2026-11-15 08:57:07.039	2026-11-15 08:57:07.039
212	يوريزول اقراص30قرص	3	67	1	0	0	f	2026-11-15 08:57:07.04	2026-11-15 08:57:07.04
213	كيتوفين30قرص	3	67	0	0	0	f	2026-11-15 08:57:07.041	2026-11-15 08:57:07.041
214	يوريزول100 30قرص	3	69	1	0	0	f	2026-11-15 08:57:07.043	2026-11-15 08:57:07.043
215	هيامول اقراص	2	70	0	0	0	f	2026-11-15 08:57:07.045	2026-11-15 08:57:07.045
216	دولوبسكوميد اقراص	3	70	0	0	0	f	2026-11-15 08:57:07.047	2026-11-15 08:57:07.047
217	اولترامول اقراص	3	70	0	0	0	f	2026-11-15 08:57:07.049	2026-11-15 08:57:07.049
218	ابو سترونغ4قرص	3	71	0	0	0	f	2026-11-15 08:57:07.05	2026-11-15 08:57:07.05
219	بروكتوسينولون مرهم20غ	3	72	0	0	0	f	2026-11-15 08:57:07.054	2026-11-15 08:57:07.054
220	فولتاميد جل استحلابي 50غ	3	72	1	0	0	f	2026-11-15 08:57:07.055	2026-11-15 08:57:07.055
221	 بولي ديرم كريم 40غ	3	72	0	0	0	f	2026-11-15 08:57:07.058	2026-11-15 08:57:07.058
222	اولتراديكس ج40غ	3	72	1	0	0	f	2026-11-15 08:57:07.061	2026-11-15 08:57:07.061
223	ادرينالين امبول	2	4	0	0	0	f	2026-11-15 08:57:07.063	2026-11-15 08:57:07.063
224	ديكلون 75 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.064	2026-11-15 08:57:07.064
225	ديكلون بلس امبول	2	4	1	0	0	f	2026-11-15 08:57:07.066	2026-11-15 08:57:07.066
226	سبازمون امبول	2	4	0	0	0	f	2026-11-15 08:57:07.067	2026-11-15 08:57:07.067
227	سالبون امبول	2	4	0	0	0	f	2026-11-15 08:57:07.069	2026-11-15 08:57:07.069
228	نيودول امبول	2	4	0	0	0	f	2026-11-15 08:57:07.071	2026-11-15 08:57:07.071
229	فينوباربيتال امبول	2	4	0	0	0	f	2026-11-15 08:57:07.072	2026-11-15 08:57:07.072
230	جنتاسين40 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.074	2026-11-15 08:57:07.074
231	جنتاسين80 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.075	2026-11-15 08:57:07.075
232	الليرغال امبول	2	4	0	0	0	f	2026-11-15 08:57:07.077	2026-11-15 08:57:07.077
233	اوندال امبول	2	4	0	0	0	f	2026-11-15 08:57:07.079	2026-11-15 08:57:07.079
234	تريام كورت امبول	2	4	0	0	0	f	2026-11-15 08:57:07.081	2026-11-15 08:57:07.081
235	هيامول امبول	2	4	0	0	0	f	2026-11-15 08:57:07.083	2026-11-15 08:57:07.083
236	ارغومين امبول	2	4	0	0	0	f	2026-11-15 08:57:07.085	2026-11-15 08:57:07.085
237	سلدين امبول	2	4	0	0	0	f	2026-11-15 08:57:07.087	2026-11-15 08:57:07.087
238	ديالين امبول	2	4	0	0	0	f	2026-11-15 08:57:07.089	2026-11-15 08:57:07.089
239	بروميكسان امبول	2	4	0	0	0	f	2026-11-15 08:57:07.091	2026-11-15 08:57:07.091
240	توبراسين20 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.092	2026-11-15 08:57:07.092
241	توبراسين40 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.094	2026-11-15 08:57:07.094
242	توبراسين80 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.096	2026-11-15 08:57:07.096
243	كيتونيد100 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.098	2026-11-15 08:57:07.098
244	هيادول5 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.099	2026-11-15 08:57:07.099
245	هيمازون امبول	2	4	0	0	0	f	2026-11-15 08:57:07.101	2026-11-15 08:57:07.101
246	هيستال امبول	2	4	0	0	0	f	2026-11-15 08:57:07.103	2026-11-15 08:57:07.103
247	لازين امبول	2	4	0	0	0	f	2026-11-15 08:57:07.105	2026-11-15 08:57:07.105
248	ميوستغمين0,5 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.107	2026-11-15 08:57:07.107
249	بانتون امبول	2	4	0	0	0	f	2026-11-15 08:57:07.109	2026-11-15 08:57:07.109
250	بريدنيزول25 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.111	2026-11-15 08:57:07.111
251	سيلو امبول	2	4	0	0	0	f	2026-11-15 08:57:07.116	2026-11-15 08:57:07.116
252	لينكومايسين300 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.117	2026-11-15 08:57:07.117
253	لينكومايسين600 امبول	2	4	0	0	0	f	2026-11-15 08:57:07.12	2026-11-15 08:57:07.12
254	كوردان امبول	2	4	0	0	0	f	2026-11-15 08:57:07.122	2026-11-15 08:57:07.122
255	ميتاميد امبول	2	4	0	0	0	f	2026-11-15 08:57:07.123	2026-11-15 08:57:07.123
256	فيتا3 اقراص  5امبولات	2	6	0	0	0	f	2026-11-15 08:57:07.125	2026-11-15 08:57:07.125
257	ايزودول اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.127	2026-11-15 08:57:07.127
258	بريدنيزول20 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.129	2026-11-15 08:57:07.129
259	بريدنيزول5 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.13	2026-11-15 08:57:07.13
260	تريبتوفين10 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.132	2026-11-15 08:57:07.132
261	تريبتوفين25 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.134	2026-11-15 08:57:07.134
262	تريبتوفين50 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.135	2026-11-15 08:57:07.135
263	دوسبافين اقراص30قرص	2	68	0	0	0	f	2026-11-15 08:57:07.137	2026-11-15 08:57:07.137
264	زاديفين اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.139	2026-11-15 08:57:07.139
265	كرتون 2مل ×100 امبولة	2	9	0	0	0	f	2026-11-15 08:57:07.141	2026-11-15 08:57:07.141
266	هيافون كبسول 20كبسولة	2	18	0	0	0	f	2026-11-15 08:57:07.142	2026-11-15 08:57:07.142
267	سولينو كبسول 20كبسولة افغانستان	2	16	1	0	0	f	2026-11-15 08:57:07.144	2026-11-15 08:57:07.144
268	هياسيف0,5	2	10	1	0	0	f	2026-11-15 08:57:07.146	2026-11-15 08:57:07.146
269	هياسيف1	2	10	1	0	0	f	2026-11-15 08:57:07.147	2026-11-15 08:57:07.147
270	توبراميد 0,3% 10مل قطرة عينية	3	73	1	0	0	f	2026-11-15 08:57:07.149	2026-11-15 08:57:07.149
271	تيريز 10مل قطرة عينية	3	73	1	0	0	f	2026-11-15 08:57:07.151	2026-11-15 08:57:07.151
272	ديكساميد10مل قطرة عينية	3	73	1	0	0	f	2026-11-15 08:57:07.153	2026-11-15 08:57:07.153
273	فلورا-ت 10مل قطرة عينية	3	73	1	0	0	f	2026-11-15 08:57:07.154	2026-11-15 08:57:07.154
274	نافانتان 10مل قطرة عينية	3	73	1	0	0	f	2026-11-15 08:57:07.156	2026-11-15 08:57:07.156
275	نازوميد200 6بويضات	3	74	0	0	0	f	2026-11-15 08:57:07.157	2026-11-15 08:57:07.157
276	ديكلون جل السعودية  30غ	2	75	0	0	0	f	2026-11-15 08:57:07.158	2026-11-15 08:57:07.158
277	برونتو كريم 5غ	3	75	1	0	0	f	2026-11-15 08:57:07.16	2026-11-15 08:57:07.16
278	جنتاميسين 0,3كريم 30غ	3	75	0	0	0	f	2026-11-15 08:57:07.162	2026-11-15 08:57:07.162
279	جنتاميسين 0.3مرهم 30 غ	3	75	0	0	0	f	2026-11-15 08:57:07.164	2026-11-15 08:57:07.164
280	ليدوجل30غ	3	75	0	0	0	f	2026-11-15 08:57:07.166	2026-11-15 08:57:07.166
281	اولتراديكس-ج مرهم20غ	3	76	1	0	0	f	2026-11-15 08:57:07.168	2026-11-15 08:57:07.168
282	بروكتو سينولون مرهم20غ	3	76	0	0	0	f	2026-11-15 08:57:07.169	2026-11-15 08:57:07.169
283	بروكتو سينولون كريم20غ	3	76	0	0	0	f	2026-11-15 08:57:07.171	2026-11-15 08:57:07.171
284	بلسم الالام كريم20غ	3	76	0	0	0	f	2026-11-15 08:57:07.172	2026-11-15 08:57:07.172
285	بولي ديرم كريم20غ	3	76	0	0	0	f	2026-11-15 08:57:07.174	2026-11-15 08:57:07.174
286	جنتاميسين ميديكو0,3%20غ 	3	76	0	0	0	f	2026-11-15 08:57:07.175	2026-11-15 08:57:07.175
287	جنتاميسين ميديكو0,3%مرهم 20غ	3	76	0	0	0	f	2026-11-15 08:57:07.177	2026-11-15 08:57:07.177
288	سالي سينولون مرهم20غ	3	76	0	0	0	f	2026-11-15 08:57:07.179	2026-11-15 08:57:07.179
289	سينولون-ن كريم20غ	3	76	0	0	0	f	2026-11-15 08:57:07.18	2026-11-15 08:57:07.18
290	فيراميد كريم20غ	3	76	1	0	0	f	2026-11-15 08:57:07.182	2026-11-15 08:57:07.182
291	كليندامايسين جل20غ	3	76	1	0	0	f	2026-11-15 08:57:07.184	2026-11-15 08:57:07.184
292	ميكوميد كريم20غ	3	76	0	0	0	f	2026-11-15 08:57:07.185	2026-11-15 08:57:07.185
293	نيستاميد بلس كريم20غ	3	76	1	0	0	f	2026-11-15 08:57:07.187	2026-11-15 08:57:07.187
294	ايزونترا 10 اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.189	2026-11-15 08:57:07.189
295	ايزونترا20 اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.19	2026-11-15 08:57:07.19
296	ايتامبي100 اقراص30قرص	2	25	1	0	0	f	2026-11-15 08:57:07.191	2026-11-15 08:57:07.191
297	تيوريل10 اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.194	2026-11-15 08:57:07.194
298	تيوريل 25 اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.195	2026-11-15 08:57:07.195
299	تيوريل 100 اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.197	2026-11-15 08:57:07.197
300	فينال25 اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.199	2026-11-15 08:57:07.199
301	فينال50 اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.201	2026-11-15 08:57:07.201
302	هيانترا 10 اقراص30قرص	2	25	1	0	0	f	2026-11-15 08:57:07.202	2026-11-15 08:57:07.202
303	هيانترا20 اقراص30قرص	2	25	1	0	0	f	2026-11-15 08:57:07.204	2026-11-15 08:57:07.204
304	هيادول0,5اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.205	2026-11-15 08:57:07.205
305	هيادول1,5 اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.207	2026-11-15 08:57:07.207
306	هيادول5 اقراص30قرص	2	25	0	0	0	f	2026-11-15 08:57:07.208	2026-11-15 08:57:07.208
307	اماركس4 اقراص20قرص	2	24	1	0	0	f	2026-11-15 08:57:07.21	2026-11-15 08:57:07.21
308	كيرول6,25 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.212	2026-11-15 08:57:07.212
309	كيرول12,5 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.214	2026-11-15 08:57:07.214
310	كيرول3,125 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.216	2026-11-15 08:57:07.216
311	كابتوبلس15/50اقراص	2	24	0	0	0	f	2026-11-15 08:57:07.217	2026-11-15 08:57:07.217
312	كايتوبلس25/25 اقراص	2	24	0	0	0	f	2026-11-15 08:57:07.219	2026-11-15 08:57:07.219
313	هياديبين 2,5اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.22	2026-11-15 08:57:07.22
314	هياديبين 5 اقراص20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.222	2026-11-15 08:57:07.222
315	لوريلو اقراص10قرص	2	23	0	0	0	f	2026-11-15 08:57:07.223	2026-11-15 08:57:07.223
316	كلوكسام 500   500كبسولة	2	77	0	0	0	f	2026-11-15 08:57:07.225	2026-11-15 08:57:07.225
317	هياميسين اقراص 16 قرص	2	78	0	0	0	f	2026-11-15 08:57:07.227	2026-11-15 08:57:07.227
318	  زيمال اقراص 20قرص	2	79	0	0	0	f	2026-11-15 08:57:07.229	2026-11-15 08:57:07.229
319	بيرول اقراص 20قرص	2	79	1	0	0	f	2026-11-15 08:57:07.23	2026-11-15 08:57:07.23
320	افيلوكسين اقراص 5قرص	2	79	1	0	0	f	2026-11-15 08:57:07.232	2026-11-15 08:57:07.232
321	هياسيللين 1000000اقراص 20قرص	2	79	0	0	0	f	2026-11-15 08:57:07.234	2026-11-15 08:57:07.234
322	ميتيدين 300 اقراص 20قرص	3	79	0	0	0	f	2026-11-15 08:57:07.236	2026-11-15 08:57:07.236
323	زينيستات قرص20قرص	3	79	1	0	0	f	2026-11-15 08:57:07.237	2026-11-15 08:57:07.237
324	كفيليكسين 20كبسولة	3	79	0	0	0	f	2026-11-15 08:57:07.239	2026-11-15 08:57:07.239
325	فولميد بلس 20مجفظة	3	79	0	1	0	f	2026-11-15 08:57:07.24	2026-11-15 08:57:07.24
326	لانزوميد  20كبسولة	3	79	0	0	0	f	2026-11-15 08:57:07.242	2026-11-15 08:57:07.242
327	كابتوزيد اقراص20قرص	3	78	0	0	0	f	2026-11-15 08:57:07.244	2026-11-15 08:57:07.244
328	بارثريم فورت اقراص10قرص	3	78	0	0	0	f	2026-11-15 08:57:07.246	2026-11-15 08:57:07.246
329	فيراميد800 اقراص20قرص	3	78	1	0	0	f	2026-11-15 08:57:07.248	2026-11-15 08:57:07.248
330	دي- نيدازول اقراص	3	78	1	0	0	f	2026-11-15 08:57:07.25	2026-11-15 08:57:07.25
331	ميتيدين 300اقراص	3	78	0	0	0	f	2026-11-15 08:57:07.251	2026-11-15 08:57:07.251
332	ريسبيردين 4اقراص	3	80	1	0	0	f	2026-11-15 08:57:07.254	2026-11-15 08:57:07.254
333	فيراميد400 اقراص 20قرص	3	80	1	0	0	f	2026-11-15 08:57:07.255	2026-11-15 08:57:07.255
334	كابتوزيد اقراص مسلفنة	3	80	0	0	0	f	2026-11-15 08:57:07.257	2026-11-15 08:57:07.257
335	مديفلوكس400اقراص مسلفنة	3	80	1	0	0	f	2026-11-15 08:57:07.258	2026-11-15 08:57:07.258
336	اولتراافلوكس400 اقراص مسلفنة	3	80	0	0	0	f	2026-11-15 08:57:07.26	2026-11-15 08:57:07.26
337	غاباميد 300 اقراص مسلفنة 	3	80	1	0	0	f	2026-11-15 08:57:07.262	2026-11-15 08:57:07.262
338	غاباميد400 اقراص مسلفنة	3	80	1	0	0	f	2026-11-15 08:57:07.263	2026-11-15 08:57:07.263
339	كلوراميكسين مرهم عيني	3	81	0	0	0	f	2026-11-15 08:57:07.265	2026-11-15 08:57:07.265
340	بيوميسين مرهم عيني	3	81	1	0	0	f	2026-11-15 08:57:07.267	2026-11-15 08:57:07.267
341	فيراميد كريم	3	81	1	0	0	f	2026-11-15 08:57:07.268	2026-11-15 08:57:07.268
342	جنتاديكس مرهم عيني	3	81	0	0	0	f	2026-11-15 08:57:07.27	2026-11-15 08:57:07.27
343	اولتراديكس مرهم عيني	3	81	0	0	0	f	2026-11-15 08:57:07.272	2026-11-15 08:57:07.272
344	ديكسابوليسيد مرهم عيني	3	81	0	0	0	f	2026-11-15 08:57:07.273	2026-11-15 08:57:07.273
345	جنتاميسين0,3 مرهم عيني	3	81	0	0	0	f	2026-11-15 08:57:07.274	2026-11-15 08:57:07.274
346	توبراميد مرهم عيني	3	81	0	0	0	f	2026-11-15 08:57:07.276	2026-11-15 08:57:07.276
347	فولميد بلس	3	82	1	0	0	f	2026-11-15 08:57:07.277	2026-11-15 08:57:07.277
348	سولتامول اقراص	3	82	0	0	0	f	2026-11-15 08:57:07.279	2026-11-15 08:57:07.279
349	ديمنهيدرينات اقراص100قرص	3	83	0	0	0	f	2026-11-15 08:57:07.28	2026-11-15 08:57:07.28
350	الكتون 100 اقراص	3	84	0	0	0	f	2026-11-15 08:57:07.282	2026-11-15 08:57:07.282
351	كابتوميد 50 اقراص	3	84	0	0	0	f	2026-11-15 08:57:07.283	2026-11-15 08:57:07.283
352	نورفيتان اقراص	3	84	0	0	0	f	2026-11-15 08:57:07.284	2026-11-15 08:57:07.284
353	فولميد اقراص	3	84	0	0	0	f	2026-11-15 08:57:07.286	2026-11-15 08:57:07.286
354	فيراميد 200 اقراص اليمن	3	84	1	0	0	f	2026-11-15 08:57:07.288	2026-11-15 08:57:07.288
355	كابتوميد 25 اقراص20قرص	3	85	0	0	0	f	2026-11-15 08:57:07.29	2026-11-15 08:57:07.29
356	ميداكلور250 12كبسولة	3	79	1	0	0	f	2026-11-15 08:57:07.291	2026-11-15 08:57:07.291
357	ميداكلور500 20قرص	3	79	1	0	0	f	2026-11-15 08:57:07.292	2026-11-15 08:57:07.292
358	فيراميد800 20قرص	3	79	1	0	0	f	2026-11-15 08:57:07.294	2026-11-15 08:57:07.294
359	فيتا3 اقراص 30قرص	2	56	0	0	0	f	2026-11-15 08:57:07.295	2026-11-15 08:57:07.295
360	الكتون100 20قرص	3	27	0	0	0	f	2026-11-15 08:57:07.296	2026-11-15 08:57:07.296
361	الكتون50 اقراص 10 قرص	3	27	0	0	0	f	2026-11-15 08:57:07.298	2026-11-15 08:57:07.298
362	كابتوميد50	3	27	0	0	0	f	2026-11-15 08:57:07.299	2026-11-15 08:57:07.299
363	نورفيتان 20 قرص	3	27	0	0	0	f	2026-11-15 08:57:07.3	2026-11-15 08:57:07.3
364	فولميد اقراص 50قرص	3	27	0	0	0	f	2026-11-15 08:57:07.302	2026-11-15 08:57:07.302
365	فيراميد 200 اقراص 20قرص اليمن	3	27	1	0	0	f	2026-11-15 08:57:07.304	2026-11-15 08:57:07.304
366	الودوبا125 30قرص	2	31	0	0	0	f	2026-11-15 08:57:07.306	2026-11-15 08:57:07.306
367	الودوبا250 30قرص	2	31	0	0	0	f	2026-11-15 08:57:07.308	2026-11-15 08:57:07.308
368	لودوبا500 30قرص	2	31	0	0	0	f	2026-11-15 08:57:07.309	2026-11-15 08:57:07.309
369	اماراكس1 20قرص	2	24	1	0	0	f	2026-11-15 08:57:07.311	2026-11-15 08:57:07.311
370	اماراكس2 20قرص	2	24	1	0	0	f	2026-11-15 08:57:07.313	2026-11-15 08:57:07.313
371	بيزورات5 20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.314	2026-11-15 08:57:07.314
372	بيزورات10 20قرص	2	24	0	0	0	f	2026-11-15 08:57:07.316	2026-11-15 08:57:07.316
373	ديكلون50 10قرص	2	23	1	0	0	f	2026-11-15 08:57:07.317	2026-11-15 08:57:07.317
374	باسبيران شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.319	2026-11-15 08:57:07.319
375	باسبيران السودان شراب 100مل	3	45	1	0	0	f	2026-11-15 08:57:07.321	2026-11-15 08:57:07.321
376	بيبي كول شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.323	2026-11-15 08:57:07.323
377	سيلوتوس شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.324	2026-11-15 08:57:07.324
378	دياريكسين شراب100مل	3	45	0	0	0	f	2026-11-15 08:57:07.326	2026-11-15 08:57:07.326
379	ديكافيتامين شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.328	2026-11-15 08:57:07.328
380	بكتوميد اطفال شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.33	2026-11-15 08:57:07.33
381	بكتوميد كبار شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.333	2026-11-15 08:57:07.333
382	نيو بكتوميد شراب 100مل	3	45	1	0	0	f	2026-11-15 08:57:07.335	2026-11-15 08:57:07.335
383	نيو بكتوميد كبار شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.337	2026-11-15 08:57:07.337
384	استوميد شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.338	2026-11-15 08:57:07.338
385	الليرجيكس شراب 100مل 	3	45	0	0	0	f	2026-11-15 08:57:07.34	2026-11-15 08:57:07.34
386	كلارامكس شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.342	2026-11-15 08:57:07.342
387	امبروكسول شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.343	2026-11-15 08:57:07.343
388	تيمو بكتول شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.345	2026-11-15 08:57:07.345
389	بنزوات البنزيل لوسيون 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.347	2026-11-15 08:57:07.347
390	سولتامول شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.348	2026-11-15 08:57:07.348
391	بروميكسين شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.35	2026-11-15 08:57:07.35
392	فالبروميد شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.352	2026-11-15 08:57:07.352
393	فالبروميد السودان شراب 100مل	3	45	0	0	0	f	2026-11-15 08:57:07.354	2026-11-15 08:57:07.354
394	مونوكسام250 شراب 60مل	2	45	0	0	0	f	2026-11-15 08:57:07.356	2026-11-15 08:57:07.356
395	اوغماسيل 457 فورت شراب 60مل	2	45	0	0	0	f	2026-11-15 08:57:07.358	2026-11-15 08:57:07.358
396	اوغماسيل 156,25 شراب 60مل	2	45	0	0	0	f	2026-11-15 08:57:07.36	2026-11-15 08:57:07.36
397	اوغماسيل 312,50 شراب 60مل	2	45	0	0	0	f	2026-11-15 08:57:07.362	2026-11-15 08:57:07.362
398	اموكسام 250 شراب 60مل	2	45	0	0	0	f	2026-11-15 08:57:07.363	2026-11-15 08:57:07.363
399	كلوكسام 250 شراب 60مل	2	45	0	0	0	f	2026-11-15 08:57:07.365	2026-11-15 08:57:07.365
400	نيوميكسين مرهم عيني	2	36	0	0	0	f	2026-11-15 08:57:07.367	2026-11-15 08:57:07.367
401	جنتاسين مرهم	2	37	0	0	0	f	2026-11-15 08:57:07.368	2026-11-15 08:57:07.368
402	جنتاسين كريم 	2	37	0	0	0	f	2026-11-15 08:57:07.37	2026-11-15 08:57:07.37
403	ديكلون كريم	2	38	0	0	0	f	2026-11-15 08:57:07.372	2026-11-15 08:57:07.372
404	هياليبسين اقراص 50 قرص	2	86	0	0	0	f	2026-11-15 08:57:07.373	2026-11-15 08:57:07.373
405	هيامول 500 قرص	2	87	0	0	0	f	2026-11-15 08:57:07.374	2026-11-15 08:57:07.374
406	بينسلامين 125 50كبسولة	2	19	0	0	0	f	2026-11-15 08:57:07.376	2026-11-15 08:57:07.376
407	بنسلامين250 50 كبسولة	2	19	0	0	0	f	2026-11-15 08:57:07.378	2026-11-15 08:57:07.378
408	اوغماسيل 156,25 شراب 100مل	2	89	0	0	0	f	2026-11-15 08:57:07.38	2026-11-15 08:57:07.38
409	اوغماسيل 156,25 100مل شراب	2	90	0	0	0	f	2026-11-15 08:57:07.383	2026-11-15 08:57:07.383
410	مونوكسام 250 100مل شراب	2	90	0	0	0	f	2026-11-15 08:57:07.385	2026-11-15 08:57:07.385
411	سيفوتاكسيم 1000عضلي	2	12	1	0	0	f	2026-11-15 08:57:07.387	2026-11-15 08:57:07.387
412	سيفوتاكسيم 1000وريدي	2	12	1	0	0	f	2026-11-15 08:57:07.388	2026-11-15 08:57:07.388
413	سيفوتاكسيم500عضلي	2	12	1	0	0	f	2026-11-15 08:57:07.39	2026-11-15 08:57:07.39
414	سيفوتاكسيم وريدي	2	12	1	0	0	f	2026-11-15 08:57:07.391	2026-11-15 08:57:07.391
415	سيفوتاكسيم عضلي/وريدي	2	12	1	0	0	f	2026-11-15 08:57:07.393	2026-11-15 08:57:07.393
416	مونوكسام250 شراب60مل	2	47	0	0	0	f	2026-11-15 08:57:07.395	2026-11-15 08:57:07.395
417	اوغماسيل457 فورت 60مل شراب	2	47	0	0	0	f	2026-11-15 08:57:07.397	2026-11-15 08:57:07.397
418	اوغماسيل312,5شراب 100مل	2	90	0	0	0	f	2026-11-15 08:57:07.399	2026-11-15 08:57:07.399
419	كروتاميتون كريم 40غ	4	101	0	0	0	f	2026-11-15 08:57:07.4	2026-11-15 08:57:07.4
420	ديبوديرم مرهم	4	93	0	0	0	f	2026-11-15 08:57:07.402	2026-11-15 08:57:07.402
421	ديبوديرم كريم 10غ	4	93	0	0	0	f	2026-11-15 08:57:07.404	2026-11-15 08:57:07.404
422	ديبوديرم مرهم 30غ	4	94	0	0	0	f	2026-11-15 08:57:07.406	2026-11-15 08:57:07.406
423	ديبوديرم كريم 30غ	4	94	0	0	0	f	2026-11-15 08:57:07.408	2026-11-15 08:57:07.408
424	ميكوزالين جل فموي 30غ 	4	95	0	0	0	f	2026-11-15 08:57:07.409	2026-11-15 08:57:07.409
425	ميكوزالين 30غ جل فموي اليمن	4	96	0	0	0	f	2026-11-15 08:57:07.411	2026-11-15 08:57:07.411
426	ميكوزالين 50غ جل فموي 	4	97	0	0	0	f	2026-11-15 08:57:07.413	2026-11-15 08:57:07.413
427	فينوجيل 40غ جل	4	98	0	0	0	f	2026-11-15 08:57:07.414	2026-11-15 08:57:07.414
428	روماتيزم ستوب 40غ جل	4	98	0	0	0	f	2026-11-15 08:57:07.416	2026-11-15 08:57:07.416
429	اندوجل 40غ جل	4	98	0	0	0	f	2026-11-15 08:57:07.417	2026-11-15 08:57:07.417
430	كروتاميتول 40غ كريم	4	98	0	0	0	f	2026-11-15 08:57:07.418	2026-11-15 08:57:07.418
431	ميكوزالين 3بويضات	4	99	0	0	0	f	2026-11-15 08:57:07.42	2026-11-15 08:57:07.42
432	ساليسيد10غ مرهم	4	100	0	0	0	f	2026-11-15 08:57:07.422	2026-11-15 08:57:07.422
433	الما فلوكس اقراص	7	115	0	1	0	f	2026-11-15 08:57:07.423	2026-11-15 08:57:07.423
434	مكلوكسام اقراص	7	115	0	1	0	f	2026-11-15 08:57:07.425	2026-11-15 08:57:07.425
435	المافيت	7	116	0	0	0	f	2026-11-15 08:57:07.426	2026-11-15 08:57:07.426
436	الما فيت	7	117	0	0	0	f	2026-11-15 08:57:07.428	2026-11-15 08:57:07.428
437	الما فيت	7	118	0	0	0	f	2026-11-15 08:57:07.43	2026-11-15 08:57:07.43
438	المافونغ اقراص	7	119	1	0	0	f	2026-11-15 08:57:07.432	2026-11-15 08:57:07.432
439	بولي بين اقراص	7	120	1	0	0	f	2026-11-15 08:57:07.434	2026-11-15 08:57:07.434
440	برازول 40ملغ اقراص	7	121	0	1	0	f	2026-11-15 08:57:07.435	2026-11-15 08:57:07.435
441	ديلوكسازول 30مضغوطة	7	122	0	0	0	f	2026-11-15 08:57:07.437	2026-11-15 08:57:07.437
442	المافين ب-ي 20مضغوطة	7	123	0	0	0	f	2026-11-15 08:57:07.438	2026-11-15 08:57:07.438
443	كاتازون30مضغوطة	7	124	0	0	0	f	2026-11-15 08:57:07.44	2026-11-15 08:57:07.44
444	تولوكس اصفر 20حب مص	3	64	1	0	0	f	2026-11-15 08:57:07.441	2026-11-15 08:57:07.441
445	تولوكس برتقالي20حب مص	3	64	1	0	0	f	2026-11-15 08:57:07.443	2026-11-15 08:57:07.443
446	هالوميد0,520قرص	3	85	0	0	0	f	2026-11-15 08:57:07.445	2026-11-15 08:57:07.445
447	هالوميد1,5 20قرص	3	85	0	0	0	f	2026-11-15 08:57:07.447	2026-11-15 08:57:07.447
448	هالوميد5 20قرص	3	85	0	0	0	f	2026-11-15 08:57:07.449	2026-11-15 08:57:07.449
449	ديكساميد0,5 20قرص	3	85	0	0	0	f	2026-11-15 08:57:07.45	2026-11-15 08:57:07.45
450	ديكساميد1,5 20قرص	3	85	0	0	0	f	2026-11-15 08:57:07.452	2026-11-15 08:57:07.452
451	استوميد 20قرص	3	85	0	0	0	f	2026-11-15 08:57:07.453	2026-11-15 08:57:07.453
452	لوتان 20قرص	3	85	0	0	0	f	2026-11-15 08:57:07.455	2026-11-15 08:57:07.455
453	ايزوردين 20قرص	3	85	0	0	0	f	2026-11-15 08:57:07.456	2026-11-15 08:57:07.456
454	دياريكس 30قرص	3	67	0	0	0	f	2026-11-15 08:57:07.458	2026-11-15 08:57:07.458
455	ديبريميد30قرص	3	68	0	0	0	f	2026-11-15 08:57:07.459	2026-11-15 08:57:07.459
456	سوبراكسيميد400 10محافظ	3	53	1	0	0	f	2026-11-15 08:57:07.461	2026-11-15 08:57:07.461
457	سوبراكسيميد200 10محافظ	3	53	1	0	0	f	2026-11-15 08:57:07.465	2026-11-15 08:57:07.465
458	ميدي فلو ن/ط 10كبسولات	3	53	1	0	0	f	2026-11-15 08:57:07.467	2026-11-15 08:57:07.467
459	سوبراكسيميد400 10محافظ	3	58	1	0	0	f	2026-11-15 08:57:07.468	2026-11-15 08:57:07.468
460	سوبراكسيميد200 10محافظ	3	58	0	0	0	f	2026-11-15 08:57:07.47	2026-11-15 08:57:07.47
461	فولميدبلس 20محفظة ن/ط	3	58	1	0	0	f	2026-11-15 08:57:07.472	2026-11-15 08:57:07.472
462	كلوراميكسين مرهم عيني	3	36	0	0	0	f	2026-11-15 08:57:07.473	2026-11-15 08:57:07.473
463	بيوميسين مرهم عيني	3	36	0	0	0	f	2026-11-15 08:57:07.475	2026-11-15 08:57:07.475
464	بيوميسين مرهم عيني اليمن	3	36	1	0	0	f	2026-11-15 08:57:07.476	2026-11-15 08:57:07.476
465	فيراميد كريم 5غ	3	36	1	0	0	f	2026-11-15 08:57:07.479	2026-11-15 08:57:07.479
466	فيراميد مرهم عيني	3	36	1	0	0	f	2026-11-15 08:57:07.481	2026-11-15 08:57:07.481
467	جنتاديكس مرهم عيني	3	36	0	0	0	f	2026-11-15 08:57:07.482	2026-11-15 08:57:07.482
468	اولتراديكس مرهم عيني	3	36	0	0	0	f	2026-11-15 08:57:07.484	2026-11-15 08:57:07.484
469	ديكسابوليسيد مرهم عيني	3	36	0	0	0	f	2026-11-15 08:57:07.486	2026-11-15 08:57:07.486
470	جنتاميسين0,3%مرهم عيني	3	36	0	0	0	f	2026-11-15 08:57:07.487	2026-11-15 08:57:07.487
471	توبراميد مرهم عيني	3	36	0	0	0	f	2026-11-15 08:57:07.489	2026-11-15 08:57:07.489
472	بولي تري مرهم عيني 	3	36	1	0	0	f	2026-11-15 08:57:07.491	2026-11-15 08:57:07.491
473	نيستاميد كريم 40غ	3	97	0	0	0	f	2026-11-15 08:57:07.493	2026-11-15 08:57:07.493
474	بلسم الالام 50غ كريم	3	101	2	0	0	f	2026-11-15 08:57:07.495	2026-11-15 08:57:07.495
475	اولتراديكس-ج 40غ مرهم	3	101	1	0	0	f	2026-11-15 08:57:07.497	2026-11-15 08:57:07.497
476	اولتراديكس مرهم 40غ	3	101	1	0	0	f	2026-11-15 08:57:07.499	2026-11-15 08:57:07.499
477	سالي سينولون مرهم 40غ	3	101	0	0	0	f	2026-11-15 08:57:07.5	2026-11-15 08:57:07.5
478	سالي سينولون كريم 40غ	3	101	0	0	0	f	2026-11-15 08:57:07.501	2026-11-15 08:57:07.501
479	فولتاميد جل استحلابي 50غ	3	101	1	0	0	f	2026-11-15 08:57:07.503	2026-11-15 08:57:07.503
480	سينولون -ن كريم 40غ	3	101	0	0	0	f	2026-11-15 08:57:07.505	2026-11-15 08:57:07.505
481	سينولون -ن مرهم 40غ	3	101	0	0	0	f	2026-11-15 08:57:07.506	2026-11-15 08:57:07.506
482	سينولون تار مرهم 40غ	3	101	0	0	0	f	2026-11-15 08:57:07.508	2026-11-15 08:57:07.508
483	براندكس كريم 40غ	3	101	0	0	0	f	2026-11-15 08:57:07.509	2026-11-15 08:57:07.509
484	اولتراديكس -ج 40غ مرهم	3	127	2	0	0	f	2026-11-15 08:57:07.511	2026-11-15 08:57:07.511
485	بلسم الالام 50غ كريم	3	127	1	0	0	f	2026-11-15 08:57:07.513	2026-11-15 08:57:07.513
486	ليدوجل 30غ جل	3	125	0	0	0	f	2026-11-15 08:57:07.515	2026-11-15 08:57:07.515
487	جنتاميسين -ميديكو 0,3%مرهم 30غ	3	125	0	0	0	f	2026-11-15 08:57:07.516	2026-11-15 08:57:07.516
488	جنتاميسين-ميديكو كريم 30غ	3	125	0	0	0	f	2026-11-15 08:57:07.518	2026-11-15 08:57:07.518
489	فولتاميد جل استحلابي 30غ	3	125	1	0	0	f	2026-11-15 08:57:07.519	2026-11-15 08:57:07.519
490	بلسم الالام 50غ كريم	3	126	1	0	0	f	2026-11-15 08:57:07.521	2026-11-15 08:57:07.521
491	سالي سينولون 20غ مرهم	3	128	0	0	0	f	2026-11-15 08:57:07.522	2026-11-15 08:57:07.522
492	بروكتو سينولون مرهم 20غ	3	128	0	0	0	f	2026-11-15 08:57:07.523	2026-11-15 08:57:07.523
493	جنتاميسين0,3%مرهم عيني	3	129	0	0	0	f	2026-11-15 08:57:07.525	2026-11-15 08:57:07.525
494	باسبيران تحاميل 8 تحاميل	3	74	0	0	0	f	2026-11-15 08:57:07.527	2026-11-15 08:57:07.527
495	جينوميد 100 6بويضات	3	74	0	0	0	f	2026-11-15 08:57:07.528	2026-11-15 08:57:07.528
496	دولوبسكوميد تحاميل 8تحاميل	3	74	0	0	0	f	2026-11-15 08:57:07.53	2026-11-15 08:57:07.53
497	اولترامول 125 للرضع 8تحاميل	3	130	0	0	0	f	2026-11-15 08:57:07.532	2026-11-15 08:57:07.532
498	اولترامول 250 اطفال 8 تحاميل	3	130	0	0	0	f	2026-11-15 08:57:07.533	2026-11-15 08:57:07.533
499	ميداكس تحاميل 8 تحاميل	3	130	0	0	0	f	2026-11-15 08:57:07.534	2026-11-15 08:57:07.534
500	اولترامول 125للرضع 8تحاميل	3	131	0	0	0	f	2026-11-15 08:57:07.536	2026-11-15 08:57:07.536
501	اولترامول250 اطفال 8 تحاميل	3	131	0	0	0	f	2026-11-15 08:57:07.537	2026-11-15 08:57:07.537
502	اولترامول كبار 8تحاميل	3	131	0	0	0	f	2026-11-15 08:57:07.539	2026-11-15 08:57:07.539
503	اولترامول 125للرضع 8 تحاميل	3	132	0	0	0	f	2026-11-15 08:57:07.54	2026-11-15 08:57:07.54
504	اولترامول 250 اطفال 8تحاميل	3	132	0	0	0	f	2026-11-15 08:57:07.541	2026-11-15 08:57:07.541
505	جينوميد100 6بويضات	3	132	0	0	0	f	2026-11-15 08:57:07.543	2026-11-15 08:57:07.543
506	نازوميد 400 6بويضات	3	132	0	0	0	f	2026-11-15 08:57:07.545	2026-11-15 08:57:07.545
507	فورتيكام 10تحاميل	3	133	0	0	0	f	2026-11-15 08:57:07.547	2026-11-15 08:57:07.547
508	اندوميتاسين 10تحاميل	3	133	0	0	0	f	2026-11-15 08:57:07.548	2026-11-15 08:57:07.548
509	بروكتو سينولون 10تحاميل	8	133	0	0	0	f	2026-11-15 08:57:07.55	2026-11-15 08:57:07.55
510	بروكتو سينولون 10تحاميل	3	134	0	0	0	f	2026-11-15 08:57:07.552	2026-11-15 08:57:07.552
511	فولتاميد25 10تحاميل	3	134	0	0	0	f	2026-11-15 08:57:07.553	2026-11-15 08:57:07.553
512	ميداكس كبار 10تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.555	2026-11-15 08:57:07.555
513	ميداكس للرضع 10تحاميل	8	135	0	0	0	f	2026-11-15 08:57:07.556	2026-11-15 08:57:07.556
514	دولوبسكوميد كبار 10تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.558	2026-11-15 08:57:07.558
515	فولتاميد100 10تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.562	2026-11-15 08:57:07.562
516	بروكتو سينولون 10تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.564	2026-11-15 08:57:07.564
517	يوريزول300 10 تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.566	2026-11-15 08:57:07.566
518	كيتوفين 10تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.567	2026-11-15 08:57:07.567
519	لاكزاميد5 اطفال 10 تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.569	2026-11-15 08:57:07.569
520	لاكزاميد 10 كبار 10 تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.571	2026-11-15 08:57:07.571
521	اندوميتاسين 10 تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.572	2026-11-15 08:57:07.572
522	اندوميتاسين احمر للتصدير 10 تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.573	2026-11-15 08:57:07.573
523	اولترامول 125للرضع 8تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.575	2026-11-15 08:57:07.575
524	فولتاميد 12,5 10 تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.577	2026-11-15 08:57:07.577
525	فولتاميد25 10تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.579	2026-11-15 08:57:07.579
526	فولتاميد 50 10 تحاميل	3	135	0	0	0	f	2026-11-15 08:57:07.58	2026-11-15 08:57:07.58
527	نازوميد 400 6بويضات	3	136	0	0	0	f	2026-11-15 08:57:07.582	2026-11-15 08:57:07.582
528	فيراميد 800 20 قرص	3	136	1	0	0	f	2026-11-15 08:57:07.584	2026-11-15 08:57:07.584
529	ميترونيدازول 10بويضات	3	137	1	0	0	f	2026-11-15 08:57:07.585	2026-11-15 08:57:07.585
530	فيراميد شراب 100مل	3	45	1	0	0	f	2026-11-15 08:57:07.587	2026-11-15 08:57:07.587
531	كيفيليكسين 250 60مل	3	89	1	0	0	f	2026-11-15 08:57:07.589	2026-11-15 08:57:07.589
532	زيناميد250 60مل شراب	3	89	1	0	0	f	2026-11-15 08:57:07.59	2026-11-15 08:57:07.59
533	سوبراكسيميد بودرة جافة 60مل	3	89	1	0	0	f	2026-11-15 08:57:07.592	2026-11-15 08:57:07.592
534	فالبروميد اليمن 100مل	3	89	0	0	0	f	2026-11-15 08:57:07.594	2026-11-15 08:57:07.594
535	فالبروميد 100مل شراب	3	89	0	0	0	f	2026-11-15 08:57:07.595	2026-11-15 08:57:07.595
536	سيفادروكس 250 100مل شراب	3	89	1	0	0	f	2026-11-15 08:57:07.596	2026-11-15 08:57:07.596
537	سيفادروكس 500 100مل شراب	3	89	1	0	0	f	2026-11-15 08:57:07.598	2026-11-15 08:57:07.598
538	نيستاميد ن/ط 60مل شراب	3	89	1	0	0	f	2026-11-15 08:57:07.599	2026-11-15 08:57:07.599
539	نيستاميد 60مل شراب	3	89	1	0	0	f	2026-11-15 08:57:07.601	2026-11-15 08:57:07.601
540	ميداكلور125 60مل شراب	3	89	1	0	0	f	2026-11-15 08:57:07.602	2026-11-15 08:57:07.602
541	ميداكلور 250 60مل شراب	3	89	1	0	0	f	2026-11-15 08:57:07.604	2026-11-15 08:57:07.604
542	كيفيلكسين25060مل شراب	8	50	1	0	0	f	2026-11-15 08:57:07.605	2026-11-15 08:57:07.605
543	ميدي -فلو 60مل شراب	3	50	1	0	0	f	2026-11-15 08:57:07.606	2026-11-15 08:57:07.606
544	سيفيبرول 250 60مل شراب	3	50	1	0	0	f	2026-11-15 08:57:07.607	2026-11-15 08:57:07.607
545	سيفادروكس500 100مل شراب	3	49	0	0	0	f	2026-11-15 08:57:07.609	2026-11-15 08:57:07.609
546	فلورا-ج 10مل قطرة عينية	3	73	1	0	0	f	2026-11-15 08:57:07.611	2026-11-15 08:57:07.611
547	اوتيكول 10مل قطرة اذنية/انفية	3	140	0	0	0	f	2026-11-15 08:57:07.612	2026-11-15 08:57:07.612
548	كلورامفينكول10مل اليمن	3	140	0	0	0	f	2026-11-15 08:57:07.614	2026-11-15 08:57:07.614
549	ميكوميد 15مل محلول	3	139	0	0	0	f	2026-11-15 08:57:07.615	2026-11-15 08:57:07.615
550	سلفدرين اطفال 10مل اذنية/انفية	3	139	0	0	0	f	2026-11-15 08:57:07.617	2026-11-15 08:57:07.617
551	سلفدرين كبار 10مل قطرة اذنية/انفية	3	139	0	0	0	f	2026-11-15 08:57:07.618	2026-11-15 08:57:07.618
552	تعبئة	9	141	0	1	0	f	2026-11-15 08:57:07.62	2026-11-15 08:57:07.62
553	مكياج كريم	9	142	0	1	0	f	2026-11-15 08:57:07.621	2026-11-15 08:57:07.621
554	مكياج كريم	9	143	0	1	0	f	2026-11-15 08:57:07.622	2026-11-15 08:57:07.622
555	تعبئة	9	144	0	1	0	f	2026-11-15 08:57:07.624	2026-11-15 08:57:07.624
556	تعبئة بودرة 	9	145	0	1	0	f	2026-11-15 08:57:07.625	2026-11-15 08:57:07.625
557	تعبئة حمرة خد	9	146	0	1	0	f	2026-11-15 08:57:07.627	2026-11-15 08:57:07.627
558	تعبئة بودرة خد	9	147	0	1	0	f	2026-11-15 08:57:07.628	2026-11-15 08:57:07.628
559	بودرة خد مليسة (حمرة خد)	9	148	0	1	0	f	2026-11-15 08:57:07.63	2026-11-15 08:57:07.63
560	بودرة مضغوطة	9	149	0	1	0	f	2026-11-15 08:57:07.631	2026-11-15 08:57:07.631
561	علبة كابتشينو	9	150	0	0	0	f	2026-11-15 08:57:07.633	2026-11-15 08:57:07.633
562	بروستد كريش قياس صغير	8	152	0	0	0	f	2026-11-15 08:57:07.634	2026-11-15 08:57:07.634
563	علبة كريش قياس كبير	8	151	0	0	0	f	2026-11-15 08:57:07.636	2026-11-15 08:57:07.636
564	اي سي بي كوزميكس بلوس	10	153	0	0	0	f	2026-11-15 08:57:07.638	2026-11-15 08:57:07.638
565	ماستي سير	10	154	0	0	0	f	2026-11-15 08:57:07.64	2026-11-15 08:57:07.64
566	دلتا -ك 	5	13	0	0	0	f	2026-11-15 08:57:07.641	2026-11-15 08:57:07.641
567	تايلور 20% محلول	5	13	0	0	0	f	2026-11-15 08:57:07.643	2026-11-15 08:57:07.643
568	سبيراديكس20%محلول	5	13	0	0	0	f	2026-11-15 08:57:07.645	2026-11-15 08:57:07.645
569	هستا	5	13	0	0	0	f	2026-11-15 08:57:07.647	2026-11-15 08:57:07.647
570	دلتا بريم10%محلول	5	13	0	0	0	f	2026-11-15 08:57:07.648	2026-11-15 08:57:07.648
571	دلتا-ك50مل	5	13	1	0	0	f	2026-11-15 08:57:07.65	2026-11-15 08:57:07.65
572	تايلور20%50مل	5	13	1	0	0	f	2026-11-15 08:57:07.651	2026-11-15 08:57:07.651
573	سبيراديكس20% 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.654	2026-11-15 08:57:07.654
574	هستا 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.656	2026-11-15 08:57:07.656
575	دلتا بريم 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.658	2026-11-15 08:57:07.658
576	انروكس20% 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.661	2026-11-15 08:57:07.661
577	دلتامايسين 20% 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.663	2026-11-15 08:57:07.663
578	دلتا زيكس 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.665	2026-11-15 08:57:07.665
579	لينكو-س 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.666	2026-11-15 08:57:07.666
580	دلتا ديكس 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.668	2026-11-15 08:57:07.668
581	جنتا ت-س 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.67	2026-11-15 08:57:07.67
582	دلتا فينكول 30% 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.672	2026-11-15 08:57:07.672
583	دلتا موكس15% 50مل	5	13	1	0	0	f	2026-11-15 08:57:07.674	2026-11-15 08:57:07.674
584	امبي بلاس 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.676	2026-11-15 08:57:07.676
585	سيفالوكس 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.677	2026-11-15 08:57:07.677
586	انروكس5% 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.679	2026-11-15 08:57:07.679
587	سيبروكس5% 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.68	2026-11-15 08:57:07.68
588	دلتا جين 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.682	2026-11-15 08:57:07.682
589	جنتا 10% 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.683	2026-11-15 08:57:07.683
590	دلتا بريم 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.685	2026-11-15 08:57:07.685
591	انروكس 10% 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.687	2026-11-15 08:57:07.687
592	دلتا مايسين 20% 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.689	2026-11-15 08:57:07.689
593	دلتا فيت 3 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.691	2026-11-15 08:57:07.691
594	جنتا ت-س 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.693	2026-11-15 08:57:07.693
595	دلتا موكس 15% 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.695	2026-11-15 08:57:07.695
596	تايلور 20% 100مل	5	102	1	0	0	f	2026-11-15 08:57:07.696	2026-11-15 08:57:07.696
597	دياريكسين 125مل	5	103	1	0	0	f	2026-11-15 08:57:07.698	2026-11-15 08:57:07.698
598	دلتا مكتين 50مل	5	104	1	0	0	f	2026-11-15 08:57:07.7	2026-11-15 08:57:07.7
599	دلتا مكتين 100مل	5	105	1	0	0	f	2026-11-15 08:57:07.701	2026-11-15 08:57:07.701
600	دلتا مكتين 50مل	5	106	1	0	0	f	2026-11-15 08:57:07.702	2026-11-15 08:57:07.702
601	بريدينيسد10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.704	2026-11-15 08:57:07.704
602	جنتاميسين10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.705	2026-11-15 08:57:07.705
603	ميديكائين 0,4%10مل قطرةعينية	3	138	0	0	0	f	2026-11-15 08:57:07.707	2026-11-15 08:57:07.707
604	ميدرياميد 1%5مل قطرة عينية	3	138	1	0	0	f	2026-11-15 08:57:07.712	2026-11-15 08:57:07.712
605	سلفدرين اطفال 10مل قطرة اذنية/انفية	3	138	0	0	0	f	2026-11-15 08:57:07.714	2026-11-15 08:57:07.714
606	سلفدرين كبار 10مل قطرة قطرة اذنية /انفية	3	138	0	0	0	f	2026-11-15 08:57:07.716	2026-11-15 08:57:07.716
607	ديكساميد-ن 10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.717	2026-11-15 08:57:07.717
608	ديكساميد 10مل عينية	3	138	0	0	0	f	2026-11-15 08:57:07.719	2026-11-15 08:57:07.719
609	اوتيكول 10مل اذنية/انفية	3	138	0	0	0	f	2026-11-15 08:57:07.721	2026-11-15 08:57:07.721
610	تروزوميد10مل عينية	3	138	0	0	0	f	2026-11-15 08:57:07.723	2026-11-15 08:57:07.723
611	توبراميد0,3% 10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.725	2026-11-15 08:57:07.725
612	باسبيران10مل نقط فموية	3	138	0	0	0	f	2026-11-15 08:57:07.727	2026-11-15 08:57:07.727
613	اوتيكلور 10مل اذنية/انفية	3	138	0	0	0	f	2026-11-15 08:57:07.729	2026-11-15 08:57:07.729
614	كوزبتول 5مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.73	2026-11-15 08:57:07.73
615	ديكساكلور 10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.732	2026-11-15 08:57:07.732
616	فلورا-ج 10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.733	2026-11-15 08:57:07.733
617	سيكلوميد1%10مل قطرة عينية	8	138	0	0	0	f	2026-11-15 08:57:07.734	2026-11-15 08:57:07.734
618	اوفتاسينس20 10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.736	2026-11-15 08:57:07.736
619	اوفتاسينس40 10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.738	2026-11-15 08:57:07.738
620	ديكسابوليسيد 10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.739	2026-11-15 08:57:07.739
621	بريدينفرين 10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.74	2026-11-15 08:57:07.74
622	فيكورتين 10مل قطرة انفية/ا\\نية	3	138	0	0	0	f	2026-11-15 08:57:07.742	2026-11-15 08:57:07.742
623	اتروبين 1% 10مل قطرة عينية	3	138	0	0	0	f	2026-11-15 08:57:07.744	2026-11-15 08:57:07.744
624	اوتيكورت 10مل قطرة اذنية	3	138	1	0	0	f	2026-11-15 08:57:07.746	2026-11-15 08:57:07.746
625	سينغوميد4 اطفال 20 قرص	3	59	1	0	0	f	2026-11-15 08:57:07.748	2026-11-15 08:57:07.748
626	جنتادكس 10مل قطرة عينية	3	138	1	0	0	f	2026-11-15 08:57:07.75	2026-11-15 08:57:07.75
627	اسي -برام 20 20قرص	3	57	1	0	0	f	2026-11-15 08:57:07.752	2026-11-15 08:57:07.752
628	اولترامول 500 كبار 10تحاميل	3	135	1	0	0	f	2026-11-15 08:57:07.754	2026-11-15 08:57:07.754
629	زيناميد125 شراب 60مل	3	89	1	0	0	f	2026-11-15 08:57:07.755	2026-11-15 08:57:07.755
630	ديكساميد-ج 10مل قطرة عينية	3	138	1	0	0	f	2026-11-15 08:57:07.757	2026-11-15 08:57:07.757
631	بولي تري مهم عيني	3	81	1	0	0	f	2026-11-15 08:57:07.758	2026-11-15 08:57:07.758
632	test	13	155	0	0	0	f	2026-11-17 16:41:27.72	2026-11-17 16:41:27.72
633	الكتون 0204	13	156	0	0	0	f	2026-11-18 11:27:56.995	2026-11-18 11:27:56.995
\.


--
-- Name: card_sheets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.card_sheets_id_seq', 53, true);


--
-- Name: cardboard_classes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cardboard_classes_id_seq', 6, true);


--
-- Name: cards_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cards_id_seq', 45, true);


--
-- Name: cards_serialNumber_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."cards_serialNumber_seq"', 45, true);


--
-- Name: customers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.customers_id_seq', 14, true);


--
-- Name: deliveries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.deliveries_id_seq', 20, true);


--
-- Name: sheet_moves_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sheet_moves_id_seq', 2, true);


--
-- Name: sheets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sheets_id_seq', 250, true);


--
-- Name: stocks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stocks_id_seq', 3, true);


--
-- Name: templates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.templates_id_seq', 156, true);


--
-- Name: traders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.traders_id_seq', 2, true);


--
-- Name: works_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.works_id_seq', 633, true);


--
-- Name: card_pricing card_pricing_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.card_pricing
    ADD CONSTRAINT card_pricing_pkey PRIMARY KEY ("cardId");


--
-- Name: card_sheets card_sheets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.card_sheets
    ADD CONSTRAINT card_sheets_pkey PRIMARY KEY (id);


--
-- Name: cardboard_classes cardboard_classes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cardboard_classes
    ADD CONSTRAINT cardboard_classes_pkey PRIMARY KEY (id);


--
-- Name: cards cards_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cards
    ADD CONSTRAINT cards_pkey PRIMARY KEY (id);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: deliveries deliveries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.deliveries
    ADD CONSTRAINT deliveries_pkey PRIMARY KEY (id);


--
-- Name: sheet_moves sheet_moves_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sheet_moves
    ADD CONSTRAINT sheet_moves_pkey PRIMARY KEY (id);


--
-- Name: sheets sheets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sheets
    ADD CONSTRAINT sheets_pkey PRIMARY KEY (id);


--
-- Name: stocks stocks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stocks
    ADD CONSTRAINT stocks_pkey PRIMARY KEY (id);


--
-- Name: templates templates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.templates
    ADD CONSTRAINT templates_pkey PRIMARY KEY (id);


--
-- Name: traders traders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.traders
    ADD CONSTRAINT traders_pkey PRIMARY KEY (id);


--
-- Name: works works_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.works
    ADD CONSTRAINT works_pkey PRIMARY KEY (id);


--
-- Name: card_sheets_cardId_sheetId_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "card_sheets_cardId_sheetId_key" ON public.card_sheets USING btree ("cardId", "sheetId");


--
-- Name: card_sheets_sheetId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "card_sheets_sheetId_idx" ON public.card_sheets USING btree ("sheetId");


--
-- Name: cardboard_classes_name_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX cardboard_classes_name_key ON public.cardboard_classes USING btree (name);


--
-- Name: cards_customerId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "cards_customerId_idx" ON public.cards USING btree ("customerId");


--
-- Name: cards_finishedDay_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "cards_finishedDay_idx" ON public.cards USING btree ("finishedDay");


--
-- Name: cards_isPriced_isWorked_isReceived_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "cards_isPriced_isWorked_isReceived_idx" ON public.cards USING btree ("isPriced", "isWorked", "isReceived");


--
-- Name: cards_kind_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX cards_kind_idx ON public.cards USING btree (kind);


--
-- Name: cards_serialNumber_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "cards_serialNumber_key" ON public.cards USING btree ("serialNumber");


--
-- Name: customers_name_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX customers_name_idx ON public.customers USING btree (name);


--
-- Name: deliveries_cardId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "deliveries_cardId_idx" ON public.deliveries USING btree ("cardId");


--
-- Name: sheet_moves_cardId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "sheet_moves_cardId_idx" ON public.sheet_moves USING btree ("cardId");


--
-- Name: sheet_moves_sheetId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "sheet_moves_sheetId_idx" ON public.sheet_moves USING btree ("sheetId");


--
-- Name: sheets_classId_gramage_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "sheets_classId_gramage_idx" ON public.sheets USING btree ("classId", gramage);


--
-- Name: sheets_gramage_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sheets_gramage_idx ON public.sheets USING btree (gramage);


--
-- Name: sheets_quantity_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sheets_quantity_idx ON public.sheets USING btree (quantity);


--
-- Name: stocks_name_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX stocks_name_key ON public.stocks USING btree (name);


--
-- Name: works_customerId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "works_customerId_idx" ON public.works USING btree ("customerId");


--
-- Name: works_name_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX works_name_idx ON public.works USING btree (name);


--
-- Name: card_pricing card_pricing_cardId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.card_pricing
    ADD CONSTRAINT "card_pricing_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES public.cards(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: card_sheets card_sheets_cardId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.card_sheets
    ADD CONSTRAINT "card_sheets_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES public.cards(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: card_sheets card_sheets_sheetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.card_sheets
    ADD CONSTRAINT "card_sheets_sheetId_fkey" FOREIGN KEY ("sheetId") REFERENCES public.sheets(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: cards cards_customerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cards
    ADD CONSTRAINT "cards_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES public.customers(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: cards cards_workId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cards
    ADD CONSTRAINT "cards_workId_fkey" FOREIGN KEY ("workId") REFERENCES public.works(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: deliveries deliveries_cardId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.deliveries
    ADD CONSTRAINT "deliveries_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES public.cards(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: sheet_moves sheet_moves_cardId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sheet_moves
    ADD CONSTRAINT "sheet_moves_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES public.cards(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: sheet_moves sheet_moves_sheetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sheet_moves
    ADD CONSTRAINT "sheet_moves_sheetId_fkey" FOREIGN KEY ("sheetId") REFERENCES public.sheets(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: sheets sheets_classId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sheets
    ADD CONSTRAINT "sheets_classId_fkey" FOREIGN KEY ("classId") REFERENCES public.cardboard_classes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: sheets sheets_stockId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sheets
    ADD CONSTRAINT "sheets_stockId_fkey" FOREIGN KEY ("stockId") REFERENCES public.stocks(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: sheets sheets_traderId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sheets
    ADD CONSTRAINT "sheets_traderId_fkey" FOREIGN KEY ("traderId") REFERENCES public.traders(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: works works_customerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.works
    ADD CONSTRAINT "works_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES public.customers(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: works works_templateId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.works
    ADD CONSTRAINT "works_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES public.templates(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

