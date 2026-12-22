// REACT COMPONENTS
import { useRef, useState, memo, useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import PropTypes from "prop-types";

// CUSTOMIZED COMPONENTS
import { EarthCanvas } from "../canvas";
import Letters from "@/components/Letters";

// PLUGIN
import emailjs from "@emailjs/browser";

// HOC
import { SectionWrapper } from "@/hoc";

// UTILITIES
import { slideIn } from "@/utils/motion";

/*
 * The contact form, in the header menu's language (layouts/Navbar): a navy panel that slides in
 * behind a yellow lead sheet, large type on hairlines, a letter roll to yellow on the send
 * button and a round outlined button with an arrow. Navy in both themes, like the menu.
 * On home it carries the section's h2; on /contact the page headline comes first.
 * Sends through EmailJS: the field names (from_name, email, message) are the template's.
 */

const MAIL = "dev@essijunior.com";
const OUT = "ease-[cubic-bezier(0.19,1,0.22,1)]";
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#FFDD4A]";
// Error text on navy: a lighter red than the brand red, which is too dark to read there.
const ERR = "text-[#FF8A84]";

// The lead sheet goes first, the panel follows, like the menu opening.
const SHEET_EASE = [0.76, 0, 0.24, 1];
const leadIn = { hidden: { x: "-104%" }, show: { x: 0, transition: { duration: 0.8, ease: SHEET_EASE } } };
const panelIn = { hidden: { x: "-104%" }, show: { x: 0, transition: { delay: 0.14, duration: 0.9, ease: SHEET_EASE } } };

const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);

// One field: label, then a large borderless input on a hairline that fills yellow on focus
// (the label turns yellow too).
function Field({ name, label, error, multiline, ...input }) {
  const id = useId();
  const errId = `${id}-err`;
  const Tag = multiline ? "textarea" : "input";
  return (
    <div className="group/field">
      <div>
        <label htmlFor={id} className="block font-plus_jakarta_sans text-[13px] font-medium leading-none text-[#F5F6F7]/70 transition-colors duration-300 group-focus-within/field:text-[#FFDD4A]">
          {label}
        </label>
        <div className="relative mt-2">
          <Tag
            id={id}
            name={name}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errId : undefined}
            rows={multiline ? 4 : undefined}
            className="block w-full resize-none border-0 bg-transparent px-0 pb-3 pt-1 font-plus_jakarta_sans text-[clamp(18px,1.55vw,22px)] font-medium
              leading-[1.35] tracking-[-0.01em] text-[#F5F6F7] caret-[#FFDD4A] outline-none placeholder:text-[#F5F6F7]/30"
            {...input}
          />
          {/* The hairline, and its yellow (or error) fill drawn from the left on focus */}
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-[#F5F6F7]/[.16]" />
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-[650ms] motion-reduce:transition-none ${OUT}
              ${error ? "scale-x-100 bg-[#FF8A84]" : "scale-x-0 bg-[#FFDD4A] group-focus-within/field:scale-x-100"}`}
          />
        </div>
        {error && (
          <p id={errId} className={`m-0 mt-2 text-[13px] leading-snug ${ERR}`}>{error}</p>
        )}
      </div>
    </div>
  );
}

Field.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  error: PropTypes.string,
  multiline: PropTypes.bool,
};

const EMPTY = { from_name: "", email: "", message: "" };

const MemoisedContact = memo(function Contact() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const isPage = pathname === "/contact";
  const reduce = useReducedMotion();

  const formRef = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  // idle → sending → sent | failed
  const [status, setStatus] = useState("idle");
  const [sentTo, setSentTo] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const next = {};
    if (!form.from_name.trim()) next.from_name = t("nameErr");
    if (!form.email.trim()) next.email = t("emailErr");
    else if (!isValidEmail(form.email)) next.email = t("emailErr2");
    if (!form.message.trim()) next.message = t("messageErr");
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      formRef.current?.elements[first]?.focus();
      return;
    }

    setStatus("sending");
    emailjs
      .sendForm(import.meta.env.VITE_SERVICE_ID, import.meta.env.VITE_TEMPLATE_ID, formRef.current, {
        publicKey: import.meta.env.VITE_PUBLIC_KEY,
      })
      .then(
        () => {
          setSentTo({ name: form.from_name.trim(), email: form.email.trim() });
          setForm(EMPTY);
          setStatus("sent");
        },
        (error) => {
          console.error("Contact form: EmailJS failed", error);
          setStatus("failed");
        },
      );
  };

  const sending = status === "sending";
  const mailLink = `text-[#F5F6F7] underline decoration-[#F5F6F7]/30 underline-offset-4 transition-colors hover:text-[#FFDD4A] hover:decoration-[#FFDD4A] ${FOCUS}`;

  return (
    <main>
      <section className="flex flex-col-reverse gap-10 overflow-hidden xl:mt-12 xl:flex-row">
        {/* The yellow lead sheet shows as an edge on the left of the navy panel. */}
        <div className="relative flex-[0.85] pl-2.5">
          <motion.div
            aria-hidden="true"
            variants={reduce ? undefined : leadIn}
            className="absolute inset-y-0 left-0 right-0 rounded-[28px] bg-[#FFDD4A] max-sm:rounded-3xl"
          />
          <motion.div
            variants={reduce ? undefined : panelIn}
            data-cursor-dark
            className="relative rounded-[28px] bg-[#080B17] px-12 pb-9 pt-10 text-[#F5F6F7] shadow-[0_40px_90px_-50px_rgba(8,11,23,.8)]
              max-[820px]:px-6 max-[820px]:pb-7 max-[820px]:pt-8 max-sm:rounded-3xl"
          >
            {!isPage && (
              <h2 className="m-0 font-plus_jakarta_sans text-[clamp(36px,4vw,52px)] font-semibold leading-none tracking-[-0.04em] text-[#F5F6F7]">
                {t("contact")}
              </h2>
            )}
            <p className={`m-0 max-w-[44ch] text-[15px] leading-relaxed text-[#F5F6F7]/70 ${isPage ? "" : "mt-4"}`}>{t("ct_intro")}</p>

            {status === "sent" && sentTo ? (
              <div role="status" className="mt-12 border-t border-[#F5F6F7]/[.16] pt-10">
                <p className="m-0 font-plus_jakarta_sans text-[clamp(28px,3vw,40px)] font-semibold leading-none tracking-[-0.03em] text-[#FFDD4A]">
                  {t("ct_sent")}
                </p>
                <p className="m-0 mt-4 max-w-[44ch] text-base leading-relaxed text-[#F5F6F7]/80">
                  {t("ct_sent_text", { name: sentTo.name, email: sentTo.email })}
                </p>
                <button
                  type="button"
                  onClick={() => { setStatus("idle"); setSentTo(null); }}
                  className={`mt-8 border-0 bg-transparent p-0 font-plus_jakarta_sans text-sm font-bold text-[#F5F6F7] underline decoration-[#FFDD4A] underline-offset-4 ${FOCUS}`}
                >
                  {t("ct_again")}
                </button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-10 flex flex-col gap-8" aria-busy={sending}>
                <Field name="from_name" label={t("name")} placeholder={t("nameE")} autoComplete="name"
                  value={form.from_name} onChange={handleChange} error={errors.from_name} />
                <Field name="email" type="email" label={t("email")} placeholder={t("emailE")} autoComplete="email"
                  value={form.email} onChange={handleChange} error={errors.email} />
                <Field name="message" multiline label={t("message")} placeholder={t("messageE")}
                  value={form.message} onChange={handleChange} error={errors.message} />

                {/* Send: a large word that letter-rolls to yellow, beside the menu's round button. */}
                <button
                  type="submit"
                  disabled={sending}
                  className={`group/send mt-2 flex w-full items-center justify-between gap-4 bg-transparent px-0 pt-4
                    text-left text-[#F5F6F7] disabled:cursor-progress ${FOCUS}`}
                >
                  <span className="relative block overflow-hidden pb-[.12em] font-plus_jakarta_sans text-[clamp(24px,2.4vw,32px)] font-medium leading-none tracking-[-0.03em]">
                    <span className="block" aria-hidden="true">
                      <Letters text={sending ? t("ct_sending") : t("ct_send")} className="group-hover/send:-translate-y-[135%] group-focus-visible/send:-translate-y-[135%]" />
                    </span>
                    <span className="absolute left-0 top-0 block text-[#FFDD4A]" aria-hidden="true">
                      <Letters text={sending ? t("ct_sending") : t("ct_send")} className="translate-y-[135%] group-hover/send:translate-y-0 group-focus-visible/send:translate-y-0" />
                    </span>
                    <span className="sr-only">{sending ? t("ct_sending") : t("ct_send")}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`grid h-[52px] w-[52px] flex-none place-items-center rounded-full border border-[#F5F6F7]/[.42] transition-[background-color,border-color,color] duration-300
                      group-hover/send:border-[#FFDD4A] group-hover/send:bg-[#FFDD4A] group-hover/send:text-[#080B17]
                      group-focus-visible/send:border-[#FFDD4A] group-focus-visible/send:bg-[#FFDD4A] group-focus-visible/send:text-[#080B17] motion-reduce:transition-none`}
                  >
                    {sending ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
                    ) : (
                      <svg viewBox="0 0 16 16" className={`h-4 w-4 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]
                        transition-transform duration-500 group-hover/send:rotate-45 motion-reduce:transition-none ${OUT}`}>
                        <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                      </svg>
                    )}
                  </span>
                </button>

                {status === "failed" && (
                  <p role="alert" className={`m-0 -mt-2 text-sm leading-relaxed ${ERR}`}>
                    {t("ct_fail")} <a href={`mailto:${MAIL}`} className={mailLink}>{MAIL}</a>
                  </p>
                )}
              </form>
            )}

            <p className="m-0 mt-8 font-space_mono text-xs leading-relaxed text-[#F5F6F7]/55">
              {t("ct_direct")} <a href={`mailto:${MAIL}`} className={mailLink}>{MAIL}</a>
            </p>
          </motion.div>
        </div>

        <motion.div
          variants={slideIn("right", "tween", 0.2, 1)}
          className="h-[350px] md:h-[550px] xl:h-auto xl:flex-1"
          data-cursor-drag="on"
        >
          <EarthCanvas />
        </motion.div>
      </section>
    </main>
  );
});

const Contact = SectionWrapper(MemoisedContact, "contact");
export default Contact;
