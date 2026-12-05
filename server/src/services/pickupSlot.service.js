import {
  convertToDate,
  getDayName,
  minutesToTime,
  timeToMinutes,
  validateDate,
  validateFutureDate,
  validateTimeRange,
  isFuturePickupSlot,
} from "../util/dateTime.util.js";
import { Branch } from "../models/branch.model.js";
import { PickupSlot } from "../models/pickupSlot.model.js";
import { createError } from "../util/error.util.js";

//generate pickup slots
export const generatePickupSlotsService = async (branchId, date) => {
  //validate date
  if (!validateFutureDate(date)) throw createError("Invalid pickup date", 400);

  //convert date
  const selectedDate = convertToDate(date);

  //find branch
  const branch = await Branch.findById(branchId);

  if (!branch) throw createError("Branch not found", 404);

  if (!branch.isActive) throw createError("Branch is inactive", 400);

  //get opening hours
  const dayName = getDayName(selectedDate);
  const hours = branch.openingHours[dayName];

  if (!hours || !validateTimeRange(hours.open, hours.close))
    throw createError("Invalid branch opening hours", 400);

  //get pickup settings
  const { slotDurationMinutes, defaultCapacity } = branch.pickupSettings;

  if (
    !Number.isInteger(slotDurationMinutes) ||
    slotDurationMinutes <= 0 ||
    !Number.isInteger(defaultCapacity) ||
    defaultCapacity <= 0
  )
    throw createError("Invalid pickup settings", 400);

  //check existing slots
  const existingSlots = await PickupSlot.exists({
    branch: branchId,
    date: selectedDate,
  });

  if (existingSlots)
    throw createError("Pickup slots already exist for this date", 409);

  //convert opening hours into minutes
  const openTime = timeToMinutes(hours.open);
  const closeTime = timeToMinutes(hours.close);

  //generate slots
  const slots = [];

  for (
    let start = openTime;
    start + slotDurationMinutes <= closeTime;
    start += slotDurationMinutes
  ) {
    const end = start + slotDurationMinutes;

    slots.push({
      date: selectedDate,
      startTime: minutesToTime(start),
      endTime: minutesToTime(end),
      capacity: defaultCapacity,
      branch: branchId,
    });
  }

  if (slots.length === 0) throw createError("No pickup slots available", 400);

  //save slots
  return await PickupSlot.insertMany(slots);
};

//get all pickup slots with filters
export const getAllPickupSlotsService = async (branch, filters) => {
  //extract filters
  const { startDate, endDate } = filters;

  //initialize query with branch
  const query = { branch };

  //filter by pickup date
  if (startDate || endDate) {
    query.date = {};

    if (startDate) {
      const start = new Date(`${startDate}T00:00:00.000+05:30`);

      if (Number.isNaN(start.getTime()))
        throw createError("Invalid start date", 400);

      query.date.$gte = start;
    }

    if (endDate) {
      const end = new Date(`${endDate}T00:00:00.000+05:30`);

      if (Number.isNaN(end.getTime()))
        throw createError("Invalid end date", 400);

      //include the entire ending date
      end.setTime(end.getTime() + 24 * 60 * 60 * 1000);

      query.date.$lt = end;
    }
  }

  //validate date range
  if (
    startDate &&
    endDate &&
    new Date(`${startDate}T00:00:00.000+05:30`) >
      new Date(`${endDate}T00:00:00.000+05:30`)
  )
    throw createError("Invalid date range", 400);

  //get all pickup slots
  const slots = await PickupSlot.find(query).sort({
    date: 1,
    startTime: 1,
  });

  //group slots by date
  const groupedSlots = {};

  slots.forEach((slot) => {
    const date = slot.date.toISOString().split("T")[0];

    if (!groupedSlots[date]) groupedSlots[date] = [];

    //add available capacity
    groupedSlots[date].push({
      ...slot.toObject(),
      availableCapacity: slot.capacity - slot.bookedCount,
    });
  });

  //return grouped slots
  return Object.entries(groupedSlots).map(([date, pickupSlots]) => ({
    date,
    pickupSlots,
  }));
};

//get pickup slots by date for admin
export const getAdminPickupSlotsByDateService = async (branch, date) => {
  //validate date
  if (!validateDate(date)) throw createError("Invalid pickup date", 400);

  //convert date
  const selectedDate = convertToDate(date);

  //get pickup slots
  const slots = await PickupSlot.find({
    branch,
    date: selectedDate,
  }).sort({ startTime: 1 });

  //add available capacity
  return slots.map((slot) => ({
    ...slot.toObject(),
    availableCapacity: slot.capacity - slot.bookedCount,
  }));
};

//get pickup slots with filters for customer
export const getPublicPickupSlotsService = async (slug, filters) => {
  //extract filters
  const { startDate, endDate } = filters;

  //validate dates
  if (!startDate || !validateDate(startDate))
    throw createError("Invalid pickup start date", 400);

  if (!endDate || !validateDate(endDate))
    throw createError("Invalid pickup end date", 400);

  //convert dates
  const start = convertToDate(startDate);
  const end = convertToDate(endDate);

  //validate date range
  if (start > end) throw createError("Invalid date range", 400);

  //find branch by slug
  const branch = await Branch.findOne({
    slug,
    isActive: true,
  });

  if (!branch) throw createError("Branch not found or inactive", 404);

  //include the entire ending date
  end.setUTCDate(end.getUTCDate() + 1);

  //get pickup slots
  const slots = await PickupSlot.find({
    branch: branch._id,
    date: {
      $gte: start,
      $lt: end,
    },
    isActive: true,
    $expr: {
      $lt: ["$bookedCount", "$capacity"],
    },
  }).sort({ date: 1, startTime: 1 });

  //exclude expired pickup slots
  return slots.filter(isFuturePickupSlot).map((slot) => ({
    ...slot.toObject(),
    availableCapacity: slot.capacity - slot.bookedCount,
  }));
};

//deactivate pickup slot
export const deactivatePickupSlotService = async (_id, branch) => {
  //find pickup slot
  const slot = await PickupSlot.findOne({ _id, branch });

  if (!slot) throw createError("Pickup slot not found", 404);

  //deactivate pickup slot
  slot.isActive = false;

  return slot.save();
};

//activate pickup slot
export const activatePickupSlotService = async (_id, branch) => {
  //find pickup slot
  const slot = await PickupSlot.findOne({ _id, branch });

  if (!slot) throw createError("Pickup slot not found", 404);

  //activate pickup slot
  slot.isActive = true;

  return slot.save();
};

//book pickup slot
export const bookPickupSlotService = async (_id, branch, session) => {
  //retrieve selected pickup slot
  const selectedSlot = await PickupSlot.findOne({
    _id,
    branch,
    isActive: true,
  }).session(session);

  //validate selected slot
  if (!selectedSlot) throw createError("Pickup slot is unavailable", 400);

  //prevent past or expired pickup bookings
  if (!isFuturePickupSlot(selectedSlot))
    throw createError("This pickup slot has expired", 400);

  //find and update pickup slot
  const slot = await PickupSlot.findOneAndUpdate(
    {
      _id,
      branch,
      isActive: true,
      date: selectedSlot.date,
      startTime: selectedSlot.startTime,
      $expr: {
        $lt: ["$bookedCount", "$capacity"],
      },
    },
    {
      $inc: {
        bookedCount: 1,
      },
    },
    {
      new: true,
      session,
    },
  );

  if (!slot) throw createError("Pickup slot is unavailable", 400);

  //recheck expiration before returning
  if (!isFuturePickupSlot(slot))
    throw createError("This pickup slot has expired", 400);

  return slot;
};

//release pickup slot
export const releasePickupSlotService = async (_id, branch, session) => {
  //find and update pickup slot
  const slot = await PickupSlot.findOneAndUpdate(
    {
      _id,
      branch,
      bookedCount: { $gt: 0 },
    },
    {
      $inc: { bookedCount: -1 },
    },
    {
      new: true,
      session,
    },
  );

  if (!slot) throw createError("Unable to release pickup slot", 400);

  return slot;
};
