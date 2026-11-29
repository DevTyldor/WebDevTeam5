import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { CollectionRecord } from "../../models/collections/CollectionRecord.js";

const recordRepository = AppDataSource.getRepository(CollectionRecord);

const me = "Stefano";

async function getAllRecords(req: Request, res: Response) {
  const filters: any = { owner: me };
  if (req.query.status) {
    filters.status = req.query.status;
  }

  const records = await recordRepository.find({
    where: filters,
    relations: { game: true },
  });
  res.json(records);
}

async function getRecordById(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const record = await recordRepository.findOne({
    where: { id: paramId, owner: me },
    relations: { game: true },
  });
  if (!record) {
    res.status(404).json({ message: "Record not found" });
    return;
  }
  res.json(record);
}

export {
    getAllRecords,
    getRecordById
}
